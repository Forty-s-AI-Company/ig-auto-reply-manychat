import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/automation/human-pacing", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/automation/human-pacing")>()),
  commentGapMs: () => 0,
  humanDelayMs: () => 0,
}));

import { assertMetaResponse, MetaRateLimitError } from "@/lib/channels/meta-errors";
import { getDb } from "@/lib/db";
import { COMMENT_REPLY_JOB, drainCommentReplies } from "@/lib/instagram/comment-queue";
import { processInstagramCommentEvent } from "@/lib/instagram/comments-sync";
import { processDueJobs } from "@/lib/jobs";
import { handleInboundMessage } from "@/lib/messages";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();
const ACCOUNT_ID = "17840000000000099";
type Refusal = "limit" | "other" | null;
let refuseMessage: (attempt: number) => Refusal = () => null;
let refuseReply: (attempt: number) => Refusal = () => null;
let messageAttempts = 0;
let replyAttempts = 0;
/** Everything Instagram accepted, in order. */
let sent: string[] = [];

const refusal = (kind: Refusal) =>
  kind === "limit"
    ? Response.json(
        { error: { message: "Application request limit reached", code: 4 } },
        { status: 400, headers: { "x-business-use-case-usage": JSON.stringify({ "1": [{ type: "instagram", estimated_time_to_regain_access: 7 }] }) } },
      )
    : Response.json({ error: { message: "This person cannot receive messages", code: 10 } }, { status: 400 });

async function setUp(texts = ["內容"], trigger: Record<string, unknown> = {}) {
  const { id: workspaceId } = await ensureDefaultWorkspace();
  const channel = await db.channel.create({
    data: {
      workspaceId,
      type: "instagram",
      name: "Instagram @limit",
      enabled: true,
      configJson: {
        loginProvider: "instagram", pageAccessToken: "t", userAccessToken: "t", instagramBusinessAccountId: ACCOUNT_ID, instagramUsername: "limit",
        userTokenExpiresAt: new Date(Date.now() + 50 * 86_400_000).toISOString(),
      },
    },
  });
  await db.automation.create({
    data: {
      workspaceId, name: "limit", enabled: true, triggerType: "keyword",
      triggerConfigJson: { keywords: ["連結"], triggerScope: "all", postSelectionMode: "all", autoLike: false, delayEnabled: false, publicReplyTexts: ["已私訊你"], ...trigger },
      steps: { create: texts.map((text, index) => ({ order: index + 1, type: "send_message" as const, configJson: { text } })) },
    },
  });
  const comment = (id: string, user = id) =>
    processInstagramCommentEvent(
      { channelType: "instagram", channelName: channel.name, instagramBusinessAccountId: ACCOUNT_ID, externalId: `user-${user}`, displayName: user, username: user, text: "想要連結", commentId: id, mediaId: "p", payload: {} },
      { channel, workspaceId },
    );
  const write = () => handleInboundMessage({ channelType: "instagram", channelId: channel.id, workspaceId, externalId: "user-dm", displayName: "dm", text: "連結" });
  return { comment, write };
}

const drain = () => drainCommentReplies({ budgetMs: 2_000 });
/** Moves the clock to the end of the pause. */
async function limitIsOver() {
  for (const job of await db.job.findMany({ where: { status: "queued" } })) {
    const payload = job.payloadJson as Record<string, unknown>;
    await db.job.update({
      where: { id: job.id },
      data: job.type === COMMENT_REPLY_JOB ? { payloadJson: { ...payload, pausedUntil: 0 } as object } : { runAt: new Date() },
    });
  }
}

beforeEach(async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  refuseMessage = refuseReply = () => null;
  messageAttempts = replyAttempts = 0;
  sent = [];
  vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => {
    const path = new URL(String(input)).pathname;
    if (path.endsWith("/me/messages")) {
      const kind = refuseMessage(++messageAttempts);
      if (kind) return refusal(kind);
      const body = JSON.parse(String(init?.body));
      sent.push(`dm ${body.recipient.comment_id || body.recipient.id} ${body.message.text ?? body.message.attachment.payload.text}`);
    } else if (path.endsWith("/replies")) {
      const kind = refuseReply(++replyAttempts);
      if (kind) return refusal(kind);
      sent.push(`reply ${path.split("/").at(-2)}`);
    }
    return Response.json({ id: "ok", message_id: `mid-${sent.length}` });
  });
  await db.job.deleteMany();
  await db.automation.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.contact.deleteMany();
  await db.channel.deleteMany();
});

describe("Meta rate limits", () => {
  it("recognises limits and how long to wait", () => {
    const check = (body: object, init: ResponseInit) => {
      try {
        assertMetaResponse(Response.json(body, init), body as never, "failed");
      } catch (error) {
        return error;
      }
    };
    expect(check({ error: { message: "x", code: 613 } }, { status: 400 })).toMatchObject({ retryAfterMs: 15 * 60_000 });
    expect(check({}, { status: 429, headers: { "retry-after": "120" } })).toMatchObject({ retryAfterMs: 120_000 });
    expect(check({ error: { message: "x", code: 10 } }, { status: 400 })).not.toBeInstanceOf(MetaRateLimitError);
    expect(check({ id: "1" }, { status: 200 })).toBeUndefined();
  });

  it("pauses the whole account, claims nothing in public, and catches up in order afterwards", async () => {
    const { comment } = await setUp();
    for (const id of ["c1", "c2", "c3"]) await comment(id);
    refuseMessage = (attempt) => (attempt === 2 ? "limit" : null);

    await drain();
    await comment("c4");
    await drain();
    expect(sent).toEqual(["dm c1 內容", "reply c1"]);
    // One refused call, then silence: calling on would make Meta's pause longer.
    expect(messageAttempts).toBe(2);
    const paused = await db.job.findFirstOrThrow({ where: { type: COMMENT_REPLY_JOB, status: "queued" }, orderBy: { runAt: "asc" } });
    expect(paused.attempts).toBe(0);
    expect((paused.payloadJson as { pausedUntil: number }).pausedUntil).toBeGreaterThan(Date.now() + 6 * 60_000);

    await limitIsOver();
    await drain();
    expect(sent.slice(2)).toEqual(["dm c2 內容", "reply c2", "dm c3 內容", "reply c3", "dm c4 內容", "reply c4"]);
    expect(await db.automationRun.groupBy({ by: ["status"], _count: true })).toEqual([{ status: "completed", _count: 4 }]);
  });

  it("does not send a finished step again when a later one hits the limit", async () => {
    const { comment } = await setUp(["第一則", "第二則"]);
    await comment("c1");
    refuseMessage = (attempt) => (attempt === 2 ? "limit" : null);
    await drain();
    await limitIsOver();
    await drain();
    expect(sent.map((item) => item.split(" ").at(-1))).toEqual(["第一則", "第二則", "c1"]);
  });

  it("repeats only the public reply when that was refused", async () => {
    const { comment } = await setUp();
    await comment("c1");
    refuseReply = (attempt) => (attempt === 1 ? "limit" : null);
    await drain();
    await limitIsOver();
    await drain();
    expect(sent).toEqual(["dm c1 內容", "reply c1"]);
  });

  it("does not say it wrote privately when the message was refused for good", async () => {
    const { comment } = await setUp();
    await comment("c1");
    refuseMessage = () => "other";
    await drain();
    expect(sent).toEqual([]);
    expect(await db.job.findFirstOrThrow()).toMatchObject({ status: "completed", lastError: expect.stringContaining("no public reply") });
  });

  it("ties each answer to its own comment when one person comments several times", async () => {
    const { comment } = await setUp();
    await comment("c1", "amy");
    await comment("c2", "amy");
    await drain();
    expect(sent).toEqual(["dm c1 內容", "reply c1", "dm c2 內容", "reply c2"]);
  });

  it("asks for the follow once the limit is over", async () => {
    const { comment } = await setUp(["內容"], { requireFollow: true, followPrompt: "請追蹤" });
    await comment("c1");
    refuseMessage = (attempt) => (attempt === 1 ? "limit" : null);
    await drain();
    expect(sent).toEqual([]);
    expect(messageAttempts).toBe(1);
    await limitIsOver();
    await drain();
    expect(sent).toEqual(["dm c1 請追蹤", "reply c1"]);
    expect(await db.job.count({ where: { type: "follow_check", status: "queued" } })).toBe(1);
  });

  it("also catches up answers to direct messages", async () => {
    const { write } = await setUp();
    refuseMessage = (attempt) => (attempt === 1 ? "limit" : null);
    await write();
    expect(sent).toEqual([]);
    await limitIsOver();
    await processDueJobs(10, { syncComments: false });
    expect(sent).toEqual(["dm user-dm 內容"]);
  });
});
