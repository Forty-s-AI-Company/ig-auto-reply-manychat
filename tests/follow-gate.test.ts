import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/automation/human-pacing", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/automation/human-pacing")>()),
  commentGapMs: () => 0,
}));

import { getDb } from "@/lib/db";
import { drainCommentReplies } from "@/lib/instagram/comment-queue";
import { processInstagramCommentEvent } from "@/lib/instagram/comments-sync";
import { FOLLOW_CHECK_JOB, watchForFollow } from "@/lib/instagram/follow-gate";
import { processDueJobs } from "@/lib/jobs";
import { handleInboundMessage } from "@/lib/messages";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();
const ACCOUNT_ID = "17840000000000088";
let follows: boolean | null = false;
let publicReplies: string[] = [];
let messages: Array<{ recipient: object; text: string; button?: string }> = [];
let refuseButtons = false;

async function setUp(automationConfig: Record<string, unknown> = {}) {
  const { id: workspaceId } = await ensureDefaultWorkspace();
  const channel = await db.channel.create({
    data: {
      workspaceId,
      type: "instagram",
      name: "Instagram @gate",
      enabled: true,
      configJson: {
        loginProvider: "instagram",
        pageAccessToken: "t",
        userAccessToken: "t",
        instagramBusinessAccountId: ACCOUNT_ID,
        instagramUsername: "gate",
        userTokenExpiresAt: new Date(Date.now() + 50 * 86_400_000).toISOString(),
      },
    },
  });
  const automation = await db.automation.create({
    data: {
      workspaceId,
      name: "gate",
      enabled: true,
      triggerType: "keyword",
      triggerConfigJson: {
        keywords: ["連結"], triggerScope: "comment", postSelectionMode: "all", autoLike: false,
        publicReplyTexts: ["已私訊你"], requireFollow: true, followPublicReply: "麻煩追蹤才能回覆你喔", followPrompt: "請先追蹤", followReminder: "還沒追蹤喔",
        ...automationConfig,
      },
      steps: { create: [{ order: 1, type: "send_message", configJson: { text: "內容" } }] },
    },
  });
  const comment = async (id: string) => {
    await processInstagramCommentEvent(
      { channelType: "instagram", channelName: channel.name, instagramBusinessAccountId: ACCOUNT_ID, externalId: "user-1", displayName: "amy", username: "amy", text: "想要連結", commentId: id, mediaId: "p", payload: {} },
      { channel, workspaceId },
    );
    await drainCommentReplies({ budgetMs: 3_000 });
  };
  const write = (text: string) =>
    handleInboundMessage({ channelType: "instagram", channelId: channel.id, workspaceId, externalId: "user-1", displayName: "user-1", text, providerMessageId: `m-${Math.random()}` });
  const runDueChecks = async () => {
    await db.job.updateMany({ where: { type: FOLLOW_CHECK_JOB, status: "queued" }, data: { runAt: new Date() } });
    await processDueJobs(10, { syncComments: false });
  };
  return { automation, comment, write, runDueChecks };
}

const texts = () => messages.map((message) => message.text);
const waiting = () => db.job.count({ where: { type: FOLLOW_CHECK_JOB, status: "queued" } });

beforeEach(async () => {
  follows = false;
  refuseButtons = false;
  publicReplies = [];
  messages = [];
  vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => {
    const path = new URL(String(input)).pathname;
    if (path.endsWith("/replies")) publicReplies.push(new URLSearchParams(String(init?.body)).get("message") || "");
    else if (path.endsWith("/me/messages")) {
      const body = JSON.parse(String(init?.body));
      const template = body.message.attachment?.payload;
      if (template && refuseButtons) return Response.json({ error: { message: "Unsupported message" } }, { status: 400 });
      messages.push({ recipient: body.recipient, text: template?.text ?? body.message.text, ...(template ? { button: template.buttons[0].title } : {}) });
    } else if (path.endsWith("/user-1")) {
      return follows === null
        ? Response.json({ error: { message: "User consent is required to access user profile" } }, { status: 400 })
        : Response.json({ name: "Amy", username: "amy", is_user_follow_business: follows });
    }
    return Response.json({ id: "ok", message_id: `mid-${messages.length}` });
  });
  await db.job.deleteMany();
  await db.automation.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.contact.deleteMany();
  await db.channel.deleteMany();
});

describe("follow before the private message", () => {
  it("sends the content straight away to a follower", async () => {
    follows = true;
    const { comment } = await setUp();
    await comment("c1");
    expect(publicReplies).toEqual(["已私訊你"]);
    expect(texts()).toEqual(["內容"]);
    expect(await waiting()).toBe(0);
  });

  it("asks a known non-follower publicly and sends the content once they follow", async () => {
    const { comment, runDueChecks } = await setUp();
    await comment("c1");
    expect(publicReplies).toEqual(["麻煩追蹤才能回覆你喔"]);
    await runDueChecks();
    expect(texts()).toEqual([]);

    follows = true;
    await runDueChecks();
    await runDueChecks();
    // The one private reply Meta allows was kept for the content.
    expect(messages).toEqual([{ recipient: { comment_id: "c1" }, text: "內容" }]);
    expect(await waiting()).toBe(0);
  });

  it("asks a first-time commenter by private reply and checks when they answer", async () => {
    follows = null;
    const { comment, write } = await setUp();
    await comment("c1");
    expect(publicReplies).toEqual(["已私訊你"]);
    expect(messages).toEqual([{ recipient: { comment_id: "c1" }, text: "請先追蹤", button: "我要領取" }]);

    follows = false;
    await write("已追蹤");
    expect(texts()).toEqual(["請先追蹤", "還沒追蹤喔"]);

    follows = true;
    await write("已追蹤");
    expect(texts()).toEqual(["請先追蹤", "還沒追蹤喔", "內容"]);
    expect(messages.at(-1)?.recipient).toEqual({ id: "user-1" });
    await write("謝謝");
    expect(messages).toHaveLength(3);
  });

  it("falls back to text when Meta refuses the button", async () => {
    follows = null;
    refuseButtons = true;
    const { comment } = await setUp();
    await comment("c1");
    expect(messages).toEqual([{ recipient: { comment_id: "c1" }, text: "請先追蹤\n\n（追蹤後回覆「我要領取」即可）" }]);
  });

  it("sends the content by itself seconds after somebody who tapped the button follows", async () => {
    follows = null;
    const { automation, comment, write } = await setUp();
    await comment("c1");
    follows = false;
    const { contact } = await write("我要領取");
    const watch = () => watchForFollow({ workspaceId: automation.workspaceId!, contactId: contact.id, budgetMs: 1_500, everyMs: 100 });
    const watching = Promise.all([watch(), watch()]);
    setTimeout(() => (follows = true), 300);
    await watching;
    expect(texts()).toEqual(["請先追蹤", "還沒追蹤喔", "內容"]);
    expect(await waiting()).toBe(0);
  });

  it("keeps checking after an answer, so following later is enough", async () => {
    follows = null;
    const { comment, write, runDueChecks } = await setUp();
    await comment("c1");
    follows = false;
    await write("好");
    follows = true;
    await runDueChecks();
    expect(texts().at(-1)).toBe("內容");
  });

  it("sends once after several comments, and nothing when the automation was turned off", async () => {
    const { automation, comment, runDueChecks } = await setUp();
    await comment("c1");
    await comment("c2");
    expect(await waiting()).toBe(1);
    await db.automation.update({ where: { id: automation.id }, data: { enabled: false } });
    follows = true;
    await runDueChecks();
    expect(texts()).toEqual([]);
  });

  it("leaves automations without the option unchanged", async () => {
    const { comment } = await setUp({ requireFollow: undefined });
    await comment("c1");
    expect(publicReplies).toEqual(["已私訊你"]);
    expect(texts()).toEqual(["內容"]);
  });
});
