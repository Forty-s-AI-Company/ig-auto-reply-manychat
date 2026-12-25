import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as deleteData } from "@/app/api/meta/data-deletion/route";
import DataDeletionPage from "@/app/data-deletion/page";
import { POST as deauthorize } from "@/app/api/meta/deauthorize/route";
import { getMetaChannelConfig } from "@/lib/channels/meta";
import { getDb } from "@/lib/db";

const db = getDb();
const SECRET = "instagram-app-secret";
const CONNECTED_AT = "2026-06-01T00:00:00.000Z";
const seconds = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);

function send(handler: (request: Request) => Promise<Response>, payload: Record<string, unknown>, secret = SECRET) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", secret).update(body).digest("base64url");
  const form = new FormData();
  form.set("signed_request", `${signature}.${body}`);
  return handler(new Request("http://localhost/api/meta/callback", { method: "POST", body: form }));
}

async function connect(workspaceId: string, name: string, oauthUserId: string) {
  const channel = await db.channel.create({
    data: {
      workspaceId,
      type: "instagram",
      name: `Instagram @${name}`,
      enabled: true,
      configJson: { loginProvider: "instagram", userAccessToken: "t", pageAccessToken: "t", instagramOauthUserId: oauthUserId, connectedAt: CONNECTED_AT },
    },
  });
  const contact = await db.contact.create({ data: { channelId: channel.id, externalId: `${name}-customer`, displayName: name, metadataJson: {} } });
  const conversation = await db.conversation.create({ data: { channelId: channel.id, contactId: contact.id, status: "open" } });
  await db.message.create({
    data: { conversationId: conversation.id, contactId: contact.id, channelId: channel.id, direction: "inbound", messageType: "text", text: "hi", payloadJson: {} },
  });
  return channel;
}

describe("Meta account callbacks", () => {
  let mine: { id: string };
  let other: { id: string };

  beforeEach(async () => {
    vi.unstubAllEnvs();
    vi.stubEnv("META_INSTAGRAM_APP_SECRET", SECRET);
    vi.stubEnv("META_APP_SECRET", "facebook-app-secret");
    await db.channel.deleteMany();
    await db.workspace.deleteMany();
    const [first, second] = await Promise.all(["first", "second"].map((slug) => db.workspace.create({ data: { name: slug, slug } })));
    mine = await connect(first.id, "mine", "user-1");
    await connect(second.id, "mine-again", "user-1");
    other = await connect(second.id, "other", "user-2");
  });

  it("deletes that account's connection, contacts and messages everywhere, and nobody else's", async () => {
    const response = await send(deleteData, { user_id: "user-1" });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.url).toContain(body.confirmation_code);
    expect(body.confirmation_code).not.toContain("user-1");
    expect((await db.channel.findMany()).map((channel) => channel.id)).toEqual([other.id]);
    expect(await db.contact.count()).toBe(1);
    expect(await db.message.count()).toBe(1);
    expect(await db.auditEvent.count({ where: { action: "meta_data_deletion_completed", resourceId: body.confirmation_code } })).toBe(1);
  });

  it("tells the user what a confirmation code led to", async () => {
    const describePage = async (code: string) =>
      (await DataDeletionPage({ searchParams: Promise.resolve({ confirmation_code: code }) })).props.description as string;
    const request = async (userId: string) => (await (await send(deleteData, { user_id: userId })).json()).confirmation_code as string;

    expect(await describePage(await request("user-1"))).toContain("已從 InboxPilot 移除");
    expect(await describePage(await request("nobody"))).toContain("沒有找到");
    expect(await describePage("made-up")).toContain("查無這個確認碼");
  });

  it("only forgets the tokens when the user removes the app", async () => {
    expect((await send(deauthorize, { user_id: "user-1", issued_at: seconds("2026-06-02T00:00:00Z") })).status).toBe(200);

    const config = getMetaChannelConfig((await db.channel.findUniqueOrThrow({ where: { id: mine.id } })).configJson);
    expect([config.userAccessToken, config.pageAccessToken]).toEqual([undefined, undefined]);
    expect(config.profileReadWarning).toBeTruthy();
    expect(getMetaChannelConfig((await db.channel.findUniqueOrThrow({ where: { id: other.id } })).configJson).userAccessToken).toBe("t");
    expect(await db.message.count()).toBe(3);
  });

  it("ignores a removal from before the account was connected again", async () => {
    await send(deauthorize, { user_id: "user-1", issued_at: seconds("2026-05-01T00:00:00Z") });
    expect(getMetaChannelConfig((await db.channel.findUniqueOrThrow({ where: { id: mine.id } })).configJson).userAccessToken).toBe("t");
  });

  it("does nothing without a valid signature", async () => {
    for (const handler of [deleteData, deauthorize]) {
      expect((await send(handler, { user_id: "user-1" }, "wrong-secret")).status).toBe(400);
      expect((await send(handler, {})).status).toBe(400);
      expect((await handler(new Request("http://localhost/x", { method: "POST" }))).status).toBe(400);
    }
    expect(await db.channel.count()).toBe(3);
  });
});
