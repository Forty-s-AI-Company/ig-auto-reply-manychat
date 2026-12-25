import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDb } from "@/lib/db";
import { commentGapMs, humanDelayMs, pickPublicReply, publicReplyOptions } from "@/lib/automation/human-pacing";
import { drainCommentReplies } from "@/lib/instagram/comment-queue";
import { processInstagramCommentEvent } from "@/lib/instagram/comments-sync";
import { processDueJobs } from "@/lib/jobs";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();
const ACCOUNT_ID = "17840000000000077";
type Call = { at: number; path: string; body: string };
let calls: Call[] = [];
let inFlight = 0;
let maxInFlight = 0;

const publicReplies = () => calls.filter((call) => call.path.endsWith("/replies"));
const directMessages = () => calls.filter((call) => call.path.endsWith("/me/messages"));
const replyText = (call: Call) => new URLSearchParams(call.body).get("message");

async function setUp(trigger: Record<string, unknown> = {}) {
  const { id: workspaceId } = await ensureDefaultWorkspace();
  const channel = await db.channel.create({
    data: {
      workspaceId,
      type: "instagram",
      name: "Instagram @queue",
      enabled: true,
      configJson: {
        loginProvider: "instagram",
        pageAccessToken: "t",
        userAccessToken: "t",
        instagramBusinessAccountId: ACCOUNT_ID,
        instagramUsername: "queue",
        userTokenExpiresAt: new Date(Date.now() + 50 * 24 * 60 * 60_000).toISOString(),
      },
    },
  });
  const automation = await db.automation.create({
    data: {
      workspaceId,
      name: "queue",
      enabled: true,
      triggerType: "keyword",
      triggerConfigJson: {
        keywords: ["連結"],
        triggerScope: "comment",
        postSelectionMode: "all",
        autoLike: false,
        delayEnabled: false,
        publicReplyTexts: ["回覆 A", "回覆 B", "回覆 C"],
        ...trigger,
      },
      steps: { create: [{ order: 1, type: "send_message", configJson: { text: "這是連結" } }] },
    },
  });
  const comment = (id: string) =>
    processInstagramCommentEvent(
      {
        channelType: "instagram",
        channelName: channel.name,
        instagramBusinessAccountId: ACCOUNT_ID,
        externalId: `user-${id}`,
        displayName: id,
        username: id,
        text: "想要連結",
        commentId: id,
        mediaId: "post-1",
        payload: {},
      },
      { channel, workspaceId },
    );
  return { automation, comment };
}

beforeEach(async () => {
  calls = [];
  inFlight = 0;
  maxInFlight = 0;
  vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => {
    calls.push({ at: Date.now(), path: new URL(String(input)).pathname, body: String(init?.body || "") });
    inFlight += 1;
    maxInFlight = Math.max(maxInFlight, inFlight);
    await new Promise((resolve) => setTimeout(resolve, 30));
    inFlight -= 1;
    return Response.json({ id: "ok", message_id: `mid-${calls.length}` });
  });
  await db.job.deleteMany();
  await db.automation.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.contact.deleteMany();
  await db.channel.deleteMany();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("human-like pacing", () => {
  it("moves the delay by at most a second either way and keeps zero at zero", () => {
    const samples = Array.from({ length: 300 }, () => humanDelayMs(3));
    expect(Math.min(...samples)).toBeGreaterThanOrEqual(2000);
    expect(Math.max(...samples)).toBeLessThanOrEqual(4000);
    expect(new Set(samples).size).toBeGreaterThan(100);
    expect(humanDelayMs(0)).toBe(0);
    expect(commentGapMs(0)).toBeGreaterThanOrEqual(1000);
  });

  it("never picks the same public reply twice in a row and still reads the old single text", () => {
    const options = ["A", "B", "C"];
    let previous = "";
    for (let index = 0; index < 100; index += 1) {
      const next = pickPublicReply(options, previous);
      expect(options).toContain(next);
      expect(next).not.toBe(previous);
      previous = next;
    }
    expect(pickPublicReply(["A"], "A")).toBe("A");
    expect(publicReplyOptions({ publicReplyText: "舊的" })).toEqual(["舊的"]);
    expect(publicReplyOptions({ publicReplyTexts: [" 一 ", "", "二", "二"], publicReplyText: "一" })).toEqual(["一", "二"]);
    expect(publicReplyOptions({ publicReplyTexts: [], publicReplyText: "" })).toEqual([]);
  });
});

describe("comment reply queue", () => {
  it("answers comments one at a time with a pause, even when two runs overlap", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const { comment } = await setUp();
    for (const id of ["c1", "c2", "c3"]) await comment(id);
    expect(calls).toEqual([]);

    // The general job runner must not send them in a batch.
    await processDueJobs(10, { syncComments: false });
    expect(calls).toEqual([]);

    await Promise.all([drainCommentReplies({ budgetMs: 10_000 }), drainCommentReplies({ budgetMs: 10_000 })]);

    expect(maxInFlight).toBe(1);
    expect(publicReplies().map((call) => call.path.split("/").at(-2))).toEqual(["c1", "c2", "c3"]);
    expect(directMessages()).toHaveLength(3);
    const times = publicReplies().map((call) => call.at);
    expect(times[1] - times[0]).toBeGreaterThanOrEqual(1000);
    expect(times[2] - times[1]).toBeGreaterThanOrEqual(1000);
    const texts = publicReplies().map(replyText);
    expect(texts[1]).not.toBe(texts[0]);
    expect(texts[2]).not.toBe(texts[1]);
  });

  it("leaves a comment for a later run when its delay does not fit in this one", async () => {
    const { comment } = await setUp({ delayEnabled: true, delaySeconds: 60 });
    await comment("c1");
    expect(await drainCommentReplies({ budgetMs: 1_000 })).toBe(0);
    expect(calls).toEqual([]);

    await db.job.updateMany({ data: { runAt: new Date(Date.now() - 62_000) } });
    // The delay was already spent waiting in the queue, so the message is not delayed again.
    expect(await drainCommentReplies({ budgetMs: 1_000 })).toBe(1);
    expect(directMessages()).toHaveLength(1);
  });

  it("does not answer when the automation was turned off meanwhile", async () => {
    const { automation, comment } = await setUp();
    await comment("c1");
    await db.automation.update({ where: { id: automation.id }, data: { enabled: false } });
    await db.job.updateMany({ data: { runAt: new Date(Date.now() - 5_000) } });
    await drainCommentReplies({ budgetMs: 1_000 });
    expect(calls).toEqual([]);
    expect((await db.job.findFirstOrThrow()).status).toBe("completed");
  });

  it("does not repeat the public reply after an interrupted run", async () => {
    const { comment } = await setUp();
    await comment("c1");
    const job = await db.job.findFirstOrThrow();
    await db.job.update({
      where: { id: job.id },
      data: {
        status: "running",
        attempts: 1,
        runAt: new Date(Date.now() - 600_000),
        lockedAt: new Date(Date.now() - 600_000),
        payloadJson: { ...(job.payloadJson as object), publicReplyStarted: true },
      },
    });
    await drainCommentReplies({ budgetMs: 2_000 });
    expect(publicReplies()).toHaveLength(0);
    expect(directMessages()).toHaveLength(1);
  });
});
