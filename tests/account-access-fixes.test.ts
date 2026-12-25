import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => void cookieJar.set(name, value),
    delete: (name: string) => void cookieJar.delete(name),
  }),
}));

import { POST as login } from "@/app/api/auth/login/route";
import { createUserWorkspaceSubscription } from "@/lib/auth-onboarding";
import { refreshDueInstagramTokens } from "@/lib/channels/instagram-token";
import { getDb } from "@/lib/db";

const db = getDb();
const DAY = 24 * 60 * 60 * 1000;
let urls: string[] = [];

async function signUp(email: string) {
  const user = await createUserWorkspaceSubscription({ email, name: email, workspaceName: email, password: "test-password" });
  return { userId: user.id, workspaceId: user.workspaces[0].workspaceId };
}

function connectInstagram(workspaceId: string, accountId: string, config: Record<string, unknown> = {}) {
  return db.channel.create({
    data: {
      workspaceId,
      type: "instagram",
      name: `Instagram @${accountId}`,
      enabled: true,
      configJson: {
        loginProvider: "instagram",
        userAccessToken: `token-${accountId}`,
        instagramBusinessAccountId: accountId,
        userTokenExpiresAt: new Date(Date.now() + 50 * DAY).toISOString(),
        ...config,
      },
    },
  });
}

beforeEach(async () => {
  vi.unstubAllEnvs();
  cookieJar.clear();
  urls = [];
  vi.stubGlobal("fetch", async (input: string | URL) => {
    const url = String(input);
    urls.push(url);
    if (url.includes("/subscribed_apps")) return Response.json({ success: true });
    return Response.json({ data: [] });
  });
  await db.channel.deleteMany();
  await db.user.deleteMany();
  await db.workspace.deleteMany();
});

describe("login", () => {
  it("accepts the email in any letter case", async () => {
    await signUp("customer@example.com");
    const attempt = (email: string, password: string) =>
      login(
        new Request("http://localhost/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json", origin: "http://localhost" },
          body: JSON.stringify({ email, password }),
        }),
      );

    expect((await attempt("Customer@Example.com", "test-password")).status).toBe(200);
    expect((await attempt("Customer@Example.com", "wrong-password")).status).toBe(401);
  });
});

describe("daily Instagram maintenance", () => {
  it("subscribes connected Instagram Login accounts to webhooks", async () => {
    const mine = await signUp("mine@example.com");
    await connectInstagram(mine.workspaceId, "ig-mine");
    await connectInstagram(mine.workspaceId, "ig-page", { loginProvider: "facebook" });

    expect(await refreshDueInstagramTokens()).toMatchObject({ scanned: 2, skipped: 2, webhooksSubscribed: 1, webhooksFailed: 0 });
    expect(urls.filter((url) => url.includes("/subscribed_apps"))).toEqual([expect.stringContaining("/ig-mine/subscribed_apps")]);
  });
});
