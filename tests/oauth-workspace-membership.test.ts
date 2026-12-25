import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ cookies: new Map<string, string>(), userId: "" }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (state.cookies.has(name) ? { name, value: state.cookies.get(name) } : undefined),
    set: (name: string, value: string) => void state.cookies.set(name, value),
    delete: (name: string) => void state.cookies.delete(name),
  }),
}));
vi.mock("@/lib/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth")>()),
  getCurrentUser: async () => (state.userId ? { id: state.userId } : null),
}));

import { GET as metaCallback } from "@/app/api/meta/oauth/callback/route";
import { createUserWorkspaceSubscription } from "@/lib/auth-onboarding";
import { getMetaChannelConfig } from "@/lib/channels/meta";
import { getDb } from "@/lib/db";

const db = getDb();
let urls: string[] = [];
let exchangeFails = false;

async function signUp(email: string) {
  const user = await createUserWorkspaceSubscription({ email, name: email, workspaceName: email, password: "test-password" });
  return { userId: user.id, workspaceId: user.workspaces[0].workspaceId };
}

beforeEach(async () => {
  vi.unstubAllEnvs();
  state.cookies.clear();
  state.userId = "";
  urls = [];
  exchangeFails = false;
  vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => {
    const url = String(input);
    urls.push(url);
    if (url.includes("api.instagram.com/oauth/access_token")) return Response.json({ access_token: "short", user_id: "ig-new" });
    if (url.includes("graph.instagram.com/access_token")) {
      // Like Meta: only GET is supported here.
      if ((init?.method || "GET") !== "GET" || exchangeFails) return Response.json({ error: { message: "Unsupported request", code: 100 } }, { status: 400 });
      return Response.json({ access_token: "long", expires_in: 5_000_000 });
    }
    if (url.includes("/subscribed_apps")) return Response.json({ success: true });
    return Response.json({ id: "ig-new", user_id: "ig-new", username: "newshop" });
  });
  await db.channel.deleteMany();
  await db.user.deleteMany();
  await db.workspace.deleteMany();
});

describe("Meta OAuth callback", () => {
  const callback = (workspaceId: string) => {
    vi.stubEnv("META_INSTAGRAM_APP_ID", "app-id");
    vi.stubEnv("META_INSTAGRAM_APP_SECRET", "app-secret");
    state.cookies.set("meta_oauth_state", "state-1");
    state.cookies.set("meta_oauth_mode", "instagram");
    state.cookies.set("meta_oauth_workspace", workspaceId);
    return metaCallback(new Request("http://localhost/api/instagram/oauth/callback?code=c&state=state-1"));
  };

  it("connects an account to the user's own workspace", async () => {
    const mine = await signUp("mine@example.com");
    state.userId = mine.userId;

    const response = await callback(mine.workspaceId);

    expect(response.headers.get("location")).toContain("connected=1");
    expect(await db.channel.count({ where: { workspaceId: mine.workspaceId, type: "instagram" } })).toBe(1);
  });

  it("stores the 60-day token with its real expiry", async () => {
    const mine = await signUp("mine@example.com");
    state.userId = mine.userId;

    await callback(mine.workspaceId);

    const config = getMetaChannelConfig((await db.channel.findFirstOrThrow({ where: { workspaceId: mine.workspaceId } })).configJson);
    expect(config.userAccessToken).toBe("long");
    const secondsLeft = (new Date(config.userTokenExpiresAt!).getTime() - Date.now()) / 1000;
    expect(Math.abs(secondsLeft - 5_000_000)).toBeLessThan(60);
  });

  it("reports a failed exchange instead of connecting with a token that dies within the hour", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    exchangeFails = true;
    const mine = await signUp("mine@example.com");
    state.userId = mine.userId;

    const response = await callback(mine.workspaceId);

    expect(response.headers.get("location")).toContain("meta_error");
    expect(await db.channel.count()).toBe(0);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("app-secret");
  });

  it.each([["another customer", true], ["a signed-out visitor", false]])("refuses %s", async (_label, signedIn) => {
    const victim = await signUp("victim@example.com");
    const attacker = await signUp("attacker@example.com");
    state.userId = signedIn ? attacker.userId : "";

    const response = await callback(victim.workspaceId);

    expect(response.headers.get("location")).toContain("invalid_state");
    expect(await db.channel.count()).toBe(0);
    expect(urls).toEqual([]);
  });
});
