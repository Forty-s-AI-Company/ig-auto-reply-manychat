import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/automation/human-pacing", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/automation/human-pacing")>()),
  commentGapMs: () => 0,
}));

import { getDb } from "@/lib/db";
import { drainCommentReplies } from "@/lib/instagram/comment-queue";
import { findUnavailablePostIds, syncInstagramCommentsFromActiveAutomations } from "@/lib/instagram/comments-sync";
import { processDueJobs } from "@/lib/jobs";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();
const ACCOUNT_ID = "17840000000000009";
const LINK = "https://example.test/guide";
const MINUTE = 60_000;

type Comment = { id: string; text: string; username: string; from?: { id: string }; timestamp?: string };
type Call = { method: string; url: URL; body: string; token: string };
let calls: Call[] = [];
let commentsByMedia: Record<string, Comment[]> = {};
let media: Array<{ id: string; comments_count: number }> = [];

const at = (minutesFromNow: number) => new Date(Date.now() + minutesFromNow * MINUTE).toISOString().replace(/\.\d+Z$/, "+0000");
const directMessages = () => calls.filter((call) => call.url.pathname.endsWith("/me/messages")).map((call) => JSON.parse(call.body));
const customerComment = (id: string, overrides: Partial<Comment> = {}): Comment => ({
  id,
  text: "想要連結",
  username: `customer-${id}`,
  from: { id: `user-${id}` },
  timestamp: at(0),
  ...overrides,
});

async function createChannel(workspaceId: string, config: Record<string, unknown> = {}) {
  return db.channel.create({
    data: {
      workspaceId,
      type: "instagram",
      name: "Instagram @polling",
      enabled: true,
      configJson: {
        loginProvider: "instagram",
        pageAccessToken: "good-token",
        userAccessToken: "good-token",
        instagramBusinessAccountId: ACCOUNT_ID,
        instagramUsername: "polling",
        connectedAt: "2026-12-25T03:15:00.000Z",
        userTokenExpiresAt: new Date(Date.now() + 50 * 24 * 60 * MINUTE).toISOString(),
        ...config,
      },
    },
  });
}

async function createAutomation(workspaceId: string, trigger: Record<string, unknown> = {}, enabledMinutesAgo = 10) {
  const automation = await db.automation.create({
    data: {
      workspaceId,
      name: "comment to link",
      enabled: true,
      triggerType: "keyword",
      triggerConfigJson: { keywords: ["連結"], triggerScope: "comment", postSelectionMode: "specific", selectedPostId: "post-1", autoLike: false, ...trigger },
      steps: { create: [{ order: 1, type: "send_message", configJson: { text: `這是你要的連結：${LINK}` } }] },
    },
  });
  return db.automation.update({ where: { id: automation.id }, data: { updatedAt: new Date(Date.now() - enabledMinutesAgo * MINUTE) } });
}

async function sync(options?: { workspaceId?: string }) {
  const results = await syncInstagramCommentsFromActiveAutomations(options);
  await drainCommentReplies({ budgetMs: 5_000 });
  return results;
}

beforeEach(async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  calls = [];
  commentsByMedia = {};
  media = [];
  vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const auth = new Headers(init?.headers).get("authorization")?.replace("Bearer ", "");
    const token = auth || url.searchParams.get("access_token") || "";
    calls.push({ method: init?.method || "GET", url, body: String(init?.body || ""), token });
    if (token === "expired-token") return Response.json({ error: { message: "Error validating access token" } }, { status: 401 });
    if (url.pathname.endsWith("/me/media")) return Response.json({ data: media });
    const commentPath = url.pathname.match(/\/([^/]+)\/comments$/);
    if (commentPath) {
      const comments = commentsByMedia[commentPath[1]];
      return comments ? Response.json({ data: comments }) : Response.json({ error: { message: "Unsupported get request" } }, { status: 400 });
    }
    return Response.json({ id: "ok", message_id: `mid-${calls.length}` });
  });
  await db.job.deleteMany();
  await db.automation.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.contact.deleteMany();
  await db.channel.deleteMany();
});

describe("Instagram comment polling", () => {
  it("sends the link privately once and shows the conversation in the inbox", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    const channel = await createChannel(workspaceId);
    await createAutomation(workspaceId);
    commentsByMedia["post-1"] = [customerComment("c1")];

    await sync();
    await sync();

    expect(directMessages()).toEqual([
      expect.objectContaining({ recipient: { comment_id: "c1" }, message: { text: `這是你要的連結：${LINK}` } }),
    ]);
    const conversation = await db.conversation.findFirstOrThrow({ include: { messages: { orderBy: { createdAt: "asc" } } } });
    expect(conversation.channelId).toBe(channel.id);
    expect(conversation.messages.map((message) => message.direction)).toEqual(["inbound", "outbound"]);
    expect((await db.automationRun.findFirstOrThrow()).status).toBe("completed");
  });

  it("answers once when two runs overlap", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    await createChannel(workspaceId);
    await createAutomation(workspaceId);
    commentsByMedia["post-1"] = [customerComment("c1")];

    await Promise.all([sync(), sync()]);

    expect(directMessages()).toHaveLength(1);
    expect(await db.message.count({ where: { direction: "inbound" } })).toBe(1);
  });

  it("leaves comments alone that are older than the automation, over a day old, undated or our own", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    await createChannel(workspaceId);
    await createAutomation(workspaceId, {}, 3 * 24 * 60);
    commentsByMedia["post-1"] = [
      customerComment("too-old", { timestamp: at(-25 * 60) }),
      customerComment("undated", { timestamp: undefined }),
      customerComment("own", { username: "Polling", from: undefined }),
    ];
    await sync();

    await db.automation.deleteMany();
    await createAutomation(workspaceId, {}, 5);
    commentsByMedia["post-1"] = [customerComment("before-enabled", { timestamp: at(-6) })];
    await sync();

    expect(directMessages()).toEqual([]);
    expect(await db.message.count()).toBe(0);
  });

  it("covers recent posts when the automation applies to every post", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    await createChannel(workspaceId);
    await createAutomation(workspaceId, { postSelectionMode: "all", selectedPostId: "" });
    media = [{ id: "post-8", comments_count: 1 }, { id: "post-9", comments_count: 0 }];
    commentsByMedia["post-8"] = [customerComment("c8")];

    await sync();

    expect(directMessages()).toHaveLength(1);
    expect(calls.some((call) => call.url.pathname.includes("post-9"))).toBe(false);
  });

  it("does not poll for automations that only answer DMs", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    await createChannel(workspaceId);
    await createAutomation(workspaceId, { triggerScope: "dm" });

    await sync();

    expect(calls).toEqual([]);
  });

  it("answers from the latest connection only, and an expired account does not stop others", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const stale = await db.workspace.create({ data: { name: "Stale", slug: `stale-${suffix}` } });
    const broken = await db.workspace.create({ data: { name: "Broken", slug: `broken-${suffix}` } });
    await createChannel(stale.id, { connectedAt: "2026-06-01T00:00:00.000Z" });
    await createChannel(broken.id, { instagramBusinessAccountId: "17840000000000010", pageAccessToken: "expired-token", userAccessToken: "expired-token" });
    const current = await createChannel(workspaceId);
    for (const id of [stale.id, broken.id, workspaceId]) await createAutomation(id);
    commentsByMedia["post-1"] = [customerComment("c1")];

    await sync();

    expect(directMessages()).toHaveLength(1);
    expect(await db.conversation.findMany({ select: { channelId: true } })).toEqual([{ channelId: current.id }]);
  });

  it("limits a manual sync to the caller's workspace and reports an unreadable post", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    await createChannel(workspaceId);
    await createAutomation(workspaceId, { selectedPostId: "deleted-post" });

    await expect(sync({ workspaceId: "someone-else" })).resolves.toEqual([]);
    expect(calls).toEqual([]);
    await expect(sync({ workspaceId })).rejects.toThrow("Unsupported get request");
  });

  it("names the posts running automations can no longer read, without logging an error every minute", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    await createChannel(workspaceId);
    await createAutomation(workspaceId, { selectedPostId: "archived" });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await findUnavailablePostIds(workspaceId)).toEqual(["archived"]);
    await processDueJobs();
    expect(consoleError).not.toHaveBeenCalled();

    commentsByMedia.archived = [];
    expect(await findUnavailablePostIds(workspaceId)).toEqual([]);
    consoleError.mockRestore();
  });

  it("does not blame the post for an expired token, a stopped automation or another workspace", async () => {
    const { id: workspaceId } = await ensureDefaultWorkspace();
    const channel = await createChannel(workspaceId);
    const automation = await createAutomation(workspaceId, { selectedPostId: "archived" });

    expect(await findUnavailablePostIds("another-workspace")).toEqual([]);
    await db.channel.update({ where: { id: channel.id }, data: { configJson: { ...(channel.configJson as object), pageAccessToken: "expired-token", userAccessToken: "expired-token" } } });
    expect(await findUnavailablePostIds(workspaceId)).toEqual([]);
    await db.channel.update({ where: { id: channel.id }, data: { configJson: channel.configJson as object } });
    await db.automation.update({ where: { id: automation.id }, data: { enabled: false } });
    expect(await findUnavailablePostIds(workspaceId)).toEqual([]);
  });
});
