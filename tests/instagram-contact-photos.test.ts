import { beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ workspaceId: "", signedIn: true }));
vi.mock("@/lib/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth")>()),
  requireApiUser: async () => (session.signedIn ? { user: { id: "u" }, response: null } : { user: null, response: new Response(null, { status: 401 }) }),
}));
vi.mock("@/lib/workspaces", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/workspaces")>()),
  getCurrentWorkspaceId: async () => session.workspaceId,
}));

import { GET as getAvatar } from "@/app/api/contacts/[id]/avatar/route";
import { GET as getMessageImage } from "@/app/api/messages/[id]/image/route";
import { POST as metaWebhook } from "@/app/api/webhooks/meta/route";
import { getDb } from "@/lib/db";
import { proxyInstagramImage } from "@/lib/instagram/image-proxy";
import { ensureDefaultWorkspace } from "@/lib/workspaces";

const db = getDb();
const ACCOUNT_ID = "17840000000000021";
const PICTURE = "https://scontent.cdninstagram.com/v/me.jpg?sig=1";
const PHOTO = "https://lookaside.fbsbx.com/ig_messaging_cdn/?asset_id=1";
const DAY = 24 * 60 * 60 * 1000;
let profileStatus = 200;
let urls: string[] = [];
const profileCalls = () => urls.filter((url) => url.includes("graph.instagram.com")).length;
const image = () => new Response(new Uint8Array([1, 2, 3]), { headers: { "content-type": "image/jpeg" } });
const params = (id: string) => ({ params: Promise.resolve({ id }) });
const request = new Request("http://localhost/");

async function receive(mid: string, message: Record<string, unknown> = { text: "你好" }) {
  const event = { sender: { id: "customer-1" }, recipient: { id: ACCOUNT_ID }, message: { mid, ...message } };
  const response = await metaWebhook(
    new Request("http://localhost/api/webhooks/meta", { method: "POST", body: JSON.stringify({ object: "instagram", entry: [{ id: ACCOUNT_ID, messaging: [event] }] }) }),
  );
  expect(response.status).toBe(200);
}

async function age(ms: number) {
  const contact = await db.contact.findFirstOrThrow();
  const metadata = contact.metadataJson as { instagramProfile: Record<string, unknown> };
  const instagramProfile = { ...metadata.instagramProfile, fetchedAt: new Date(Date.now() - ms).toISOString() };
  await db.contact.update({ where: { id: contact.id }, data: { metadataJson: { ...metadata, instagramProfile } as object } });
  return contact.id;
}

beforeEach(async () => {
  vi.stubEnv("META_APP_SECRET", "");
  vi.stubEnv("META_INSTAGRAM_APP_SECRET", "");
  profileStatus = 200;
  urls = [];
  session.signedIn = true;
  vi.stubGlobal("fetch", async (input: string | URL) => {
    const url = String(input);
    urls.push(url);
    if (url.includes("graph.instagram.com")) {
      return Response.json(
        profileStatus === 200
          ? { name: "王小明", username: "ming", profile_pic: PICTURE, follower_count: 1234, is_verified_user: false, is_user_follow_business: true }
          : { error: { message: "User consent is required" } },
        { status: profileStatus },
      );
    }
    return image();
  });
  await db.job.deleteMany();
  await db.automation.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.contact.deleteMany();
  await db.channel.deleteMany();
  session.workspaceId = (await ensureDefaultWorkspace()).id;
  await db.channel.create({
    data: {
      workspaceId: session.workspaceId,
      type: "instagram",
      name: "Instagram @photos",
      enabled: true,
      configJson: { loginProvider: "instagram", pageAccessToken: "t", userAccessToken: "t", instagramBusinessAccountId: ACCOUNT_ID, userTokenExpiresAt: new Date(Date.now() + 50 * DAY).toISOString() },
    },
  });
});

describe("Instagram contact details", () => {
  it("stores the picture and follower details once a day, and serves the picture", async () => {
    await receive("m-1");
    await receive("m-2");
    expect(profileCalls()).toBe(1);

    const contact = await db.contact.findFirstOrThrow();
    expect(contact).toMatchObject({ displayName: "王小明", metadataJson: { instagramProfile: { pictureUrl: PICTURE, followerCount: 1234, followsYou: true } } });
    const response = await getAvatar(request, params(contact.id));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    expect(profileCalls()).toBe(1);
  });

  it("looks the picture up again when its link may have expired, and does not hammer Meta when that fails", async () => {
    await receive("m-1");
    const contactId = await age(3 * DAY);
    profileStatus = 400;

    await getAvatar(request, params(contactId));
    await getAvatar(request, params(contactId));

    expect(profileCalls()).toBe(2);
    expect((await db.contact.findUniqueOrThrow({ where: { id: contactId } })).metadataJson).toMatchObject({ instagramProfile: { pictureUrl: PICTURE } });
  });

  it("keeps pictures and photos inside the workspace", async () => {
    await receive("m-1", { attachments: [{ type: "image", payload: { url: PHOTO } }] });
    const contact = await db.contact.findFirstOrThrow();
    const message = await db.message.findFirstOrThrow();
    urls = [];

    session.workspaceId = "someone-else";
    expect((await getAvatar(request, params(contact.id))).status).toBe(204);
    expect((await getMessageImage(request, params(message.id))).status).toBe(204);
    session.signedIn = false;
    expect((await getAvatar(request, params(contact.id))).status).toBe(401);
    expect((await getMessageImage(request, params(message.id))).status).toBe(401);
    expect(urls).toEqual([]);
  });
});

describe("photos sent in a conversation", () => {
  it("labels the attachment and serves the photo", async () => {
    await receive("m-1", { attachments: [{ type: "image", payload: { url: PHOTO } }] });
    const message = await db.message.findFirstOrThrow();
    expect(message.text).toBe("[圖片]");
    expect((await getMessageImage(request, params(message.id))).headers.get("content-type")).toBe("image/jpeg");
  });
});

describe("image proxy", () => {
  it.each([
    ["another site", "https://example.com/a.jpg"],
    ["an internal address", "http://169.254.169.254/latest/meta-data"],
    ["a look-alike host", "https://cdninstagram.com.evil.test/a.jpg"],
    ["a non-HTTPS link", "http://scontent.cdninstagram.com/a.jpg"],
    ["nothing", null],
  ])("never requests %s", async (_label, url) => {
    expect((await proxyInstagramImage(url)).status).toBe(204);
    expect(urls).toEqual([]);
  });

  it("does not follow a redirect off Meta's hosts, and rejects non-images", async () => {
    vi.stubGlobal("fetch", async (input: string | URL) => {
      urls.push(String(input));
      return String(input).includes("redirect")
        ? new Response(null, { status: 302, headers: { location: "http://127.0.0.1/secret" } })
        : new Response("<svg onload=alert(1)>", { headers: { "content-type": "image/svg+xml" } });
    });
    expect((await proxyInstagramImage("https://lookaside.fbsbx.com/redirect")).status).toBe(204);
    expect((await proxyInstagramImage("https://lookaside.fbsbx.com/svg")).status).toBe(204);
    expect(urls).toHaveLength(2);
  });
});
