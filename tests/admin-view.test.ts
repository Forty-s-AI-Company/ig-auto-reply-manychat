import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  user: null as null | { id: string; email: string; role: "admin" | "operator" },
  cookies: new Map<string, string>(),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (state.cookies.has(name) ? { value: state.cookies.get(name) } : undefined),
    set: (name: string, value: string) => void state.cookies.set(name, value),
  }),
}));
vi.mock("@/lib/auth", () => ({
  getCurrentUser: async () => state.user,
  requireApiUser: async () => ({ user: state.user, response: null }),
}));
vi.mock("@/lib/workspaces", () => ({ getCurrentWorkspaceId: async () => "workspace-1" }));
vi.mock("@/lib/db", () => ({ getDb: () => ({ channel: { count: async () => 1 } }) }));

import { POST } from "@/app/api/account-scope/route";
import { isAdminView } from "@/lib/admin-view";

const choose = (body: object) => POST(new Request("http://localhost/api/account-scope", { method: "POST", body: JSON.stringify(body) }));

describe("admin account view", () => {
  beforeEach(() => {
    vi.stubEnv("PLATFORM_ADMIN_EMAILS", "owner@example.com");
    state.cookies.clear();
    state.user = { id: "1", email: "owner@example.com", role: "admin" };
  });

  it("starts on for the platform admin and can be switched to what users see", async () => {
    expect(await isAdminView()).toBe(true);
    expect((await choose({ channelId: "c1", adminView: false })).status).toBe(200);
    expect(await isAdminView()).toBe(false);
    await choose({ channelId: "c1", adminView: true });
    expect(await isAdminView()).toBe(true);
  });

  it("is never available to anybody else, even with the cookie set", async () => {
    state.user = { id: "2", email: "customer@example.com", role: "admin" };
    expect((await choose({ channelId: "c1", adminView: true })).status).toBe(403);
    state.cookies.set("ip_admin_view", "on");
    expect(await isAdminView()).toBe(false);
    expect((await choose({ channelId: "c1" })).status).toBe(200);
  });
});
