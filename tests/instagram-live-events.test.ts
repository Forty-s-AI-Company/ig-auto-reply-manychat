import { beforeEach, describe, expect, it, vi } from "vitest";
// Replies go out after the webhook answered; collect that work so the tests can wait for it.
const afterTasks = vi.hoisted(() => [] as Array<() => unknown>);
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => unknown) => void afterTasks.push(task),
}));
vi.mock("@/lib/automation/human-pacing", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/automation/human-pacing")>()),
  commentGapMs: () => 0,
}));

import { POST as metaWebhookPost } from "@/app/api/webhooks/meta/route";
import { parseMetaWebhookComments } from "@/lib/channels/meta";
import { getDb } from "@/lib/db";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();
const ACCOUNT_ID = "17840000000000001";
const DAY = 24 * 60 * 60 * 1000;

type GraphCall = { method: string; url: string; body: string };
let calls: GraphCall[] = [];
let respond: (call: GraphCall) => Response = () => Response.json({ id: "ok", message_id: `mid-${calls.length}` });

const graphCalls = (part: string) => calls.filter((call) => call.url.includes(part));

async function cleanDb() {
  await db.job.deleteMany();
  await db.automation.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.contact.deleteMany();
  await db.channel.deleteMany();
}

async function createChannel(config: Record<string, unknown> = {}, workspaceId?: string) {
  return db.channel.create({
    data: {
      workspaceId: workspaceId || (await ensureDefaultWorkspace()).id,
      type: "instagram",
      name: "Instagram @shop",
      enabled: true,
      configJson: {
        loginProvider: "instagram",
        pageAccessToken: "test-token",
        userAccessToken: "test-token",
        instagramBusinessAccountId: ACCOUNT_ID,
        instagramUsername: "shop",
        userTokenExpiresAt: new Date(Date.now() + 50 * DAY).toISOString(),
        ...config,
      },
    },
  });
}

async function createMatchAllAutomation(workspaceId: string, steps: Array<{ text: string }> = []) {
  await db.automation.create({
    data: {
      workspaceId,
      name: "reply to every comment",
      enabled: true,
      triggerType: "keyword",
      triggerConfigJson: { keywords: ["價格"], triggerScope: "comment", postSelectionMode: "all", autoLike: false, publicReplyText: "價格已私訊給您" },
      steps: { create: steps.map((step, index) => ({ order: index + 1, type: "send_message", configJson: step })) },
    },
  });
}

async function postWebhook(entry: Record<string, unknown>) {
  const response = await metaWebhookPost(
    new Request("http://localhost/api/webhooks/meta", {
      method: "POST",
      body: JSON.stringify({ object: "instagram", entry: [{ id: ACCOUNT_ID, ...entry }] }),
    }),
  );
  expect(response.status).toBe(200);
  for (const task of afterTasks.splice(0)) await task();
  return response.json();
}

const comment = (id: string, from: { id: string; username?: string }, text = "請問價格") =>
  postWebhook({ changes: [{ field: "comments", value: { id, text, from, media: { id: "media-1" } } }] });
const directMessage = (mid: string, senderId: string, text = "你好") =>
  postWebhook({ messaging: [{ sender: { id: senderId }, recipient: { id: ACCOUNT_ID }, message: { mid, text } }] });

beforeEach(async () => {
  vi.unstubAllEnvs();
  vi.stubEnv("META_APP_SECRET", "");
  vi.stubEnv("META_INSTAGRAM_APP_SECRET", "");
  calls = [];
  respond = () => Response.json({ id: "ok", message_id: `mid-${calls.length}` });
  vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => {
    const call = { method: init?.method || "GET", url: String(input), body: String(init?.body || "") };
    calls.push(call);
    return respond(call);
  });
  await cleanDb();
});

describe("Instagram comment webhooks", () => {
  it("does not answer the account's own public reply", async () => {
    const channel = await createChannel();
    await createMatchAllAutomation(channel.workspaceId!);

    await comment("comment-1", { id: "customer-1", username: "customer" });
    expect(graphCalls("/replies")).toHaveLength(1);

    // Meta delivers our own reply back as a new comment, and it contains the keyword.
    await comment("reply-1", { id: ACCOUNT_ID, username: "shop" }, "價格已私訊給您");
    await comment("reply-2", { id: "scoped-id-of-shop", username: "Shop" }, "價格已私訊給您");

    expect(graphCalls("/replies")).toHaveLength(1);
    expect(await db.message.count({ where: { direction: "inbound" } })).toBe(1);
  });

  it("accepts payloads that name the comment id comment_id", () => {
    const parsed = parseMetaWebhookComments({
      object: "instagram",
      entry: [{ id: ACCOUNT_ID, changes: [{ field: "comments", value: { comment_id: "c-9", text: "hi", media: { id: "m-1" } } }] }],
    });
    expect(parsed).toEqual([expect.objectContaining({ commentId: "c-9" })]);
  });

  it("answers a later DM directly instead of as a reply to an old comment", async () => {
    const channel = await createChannel();
    await createMatchAllAutomation(channel.workspaceId!);
    await comment("comment-1", { id: "customer-1", username: "customer" });
    await directMessage("dm-1", "customer-1");

    const conversation = await db.conversation.findFirstOrThrow();
    const { sendOutboundMessage } = await import("@/lib/messages");
    await sendOutboundMessage(conversation.id, "您好");

    const sent = graphCalls("/me/messages").at(-1);
    expect(JSON.parse(sent!.body).recipient).toEqual({ id: "customer-1" });
  });

  it("still sends the first message after a comment as a private reply", async () => {
    const channel = await createChannel();
    await createMatchAllAutomation(channel.workspaceId!, [{ text: "報價單" }]);
    await comment("comment-1", { id: "customer-1", username: "customer" });

    expect(JSON.parse(graphCalls("/me/messages")[0].body).recipient).toEqual({ comment_id: "comment-1" });
  });
});

describe("Instagram DM webhooks", () => {
  it("answers a keyword DM from the connected account", async () => {
    const channel = await createChannel();
    await db.automation.create({
      data: {
        workspaceId: channel.workspaceId,
        name: "price",
        enabled: true,
        triggerType: "keyword",
        triggerConfigJson: { keywords: ["價格"], triggerScope: "dm" },
        steps: { create: [{ order: 1, type: "send_message", configJson: { text: "報價單" } }] },
      },
    });

    await directMessage("dm-1", "customer-1", "請問價格");

    const sent = graphCalls("/me/messages");
    expect(sent).toHaveLength(1);
    expect(JSON.parse(sent[0].body)).toMatchObject({ recipient: { id: "customer-1" }, message: { text: "報價單" } });
    expect(await db.channel.count()).toBe(1);
    expect(await db.conversation.findFirstOrThrow()).toMatchObject({ channelId: channel.id });
    expect((await db.automationRun.findFirstOrThrow()).status).toBe("completed");
  });
});

describe("Instagram contact names", () => {
  it("shows the sender's name and keeps a name edited by the team", async () => {
    await createChannel();
    respond = () => Response.json({ name: "王小明", username: "ming" });

    await directMessage("dm-1", "customer-1");
    const contact = await db.contact.findFirstOrThrow();
    expect(contact).toMatchObject({ displayName: "王小明", username: "ming" });

    await db.contact.update({ where: { id: contact.id }, data: { displayName: "王先生（VIP）" } });
    await directMessage("dm-2", "customer-1");
    await directMessage("dm-3", "customer-1");

    expect(await db.contact.findFirstOrThrow()).toMatchObject({ displayName: "王先生（VIP）", username: "ming" });
    expect(graphCalls("/customer-1?")).toHaveLength(1);
  });

  it("still stores the message when the profile cannot be read, and retries on the next one", async () => {
    await createChannel();
    respond = () => Response.json({ error: { message: "User consent is required" } }, { status: 400 });
    await directMessage("dm-1", "customer-1");
    expect(await db.contact.findFirstOrThrow()).toMatchObject({ displayName: "customer-1" });

    respond = () => Response.json({ username: "ming" });
    await directMessage("dm-2", "customer-1");
    expect(await db.contact.findFirstOrThrow()).toMatchObject({ displayName: "ming" });
    expect(await db.message.count()).toBe(2);
  });
});

describe("Instagram account connected in several workspaces", () => {
  async function connectElsewhere(config: Record<string, unknown>, enabled = true) {
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const workspace = await db.workspace.create({ data: { name: "Other", slug: `other-connection-${suffix}` } });
    const channel = await createChannel(config, workspace.id);
    return db.channel.update({ where: { id: channel.id }, data: { enabled } });
  }

  it("files DMs and comments under the latest connection only", async () => {
    const stale = await connectElsewhere({ connectedAt: "2026-06-01T00:00:00.000Z", pageAccessToken: "expired-token" });
    const current = await createChannel({ connectedAt: "2026-12-25T03:15:00.000Z" });
    const staleAgain = await connectElsewhere({ connectedAt: "2026-07-01T00:00:00.000Z", pageAccessToken: "expired-token" });
    await createMatchAllAutomation(current.workspaceId!);

    await directMessage("dm-1", "customer-1");
    await comment("comment-1", { id: "customer-2", username: "customer" });

    const conversations = await db.conversation.findMany({ select: { channelId: true } });
    expect(conversations).toEqual([{ channelId: current.id }, { channelId: current.id }]);
    expect(await db.message.count({ where: { channelId: { in: [stale.id, staleAgain.id] } } })).toBe(0);
    expect(graphCalls("/replies")).toHaveLength(1);
  });

  it("prefers an enabled connection over a newer one that was turned off", async () => {
    const off = await connectElsewhere({ connectedAt: "2026-12-25T03:15:00.000Z" }, false);
    const enabled = await createChannel({ connectedAt: "2026-06-01T00:00:00.000Z" });

    await directMessage("dm-1", "customer-1");

    expect(await db.conversation.findFirstOrThrow()).toMatchObject({ channelId: enabled.id });
    expect(await db.channel.findUniqueOrThrow({ where: { id: off.id } })).toMatchObject({ enabled: false });
  });
});
