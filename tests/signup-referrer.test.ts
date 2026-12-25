import { beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ userId: "", cookies: new Map<string, string>() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (session.cookies.has(name) ? { value: session.cookies.get(name) } : undefined),
    set: (name: string, value: string) => void session.cookies.set(name, value),
    delete: (name: string) => void session.cookies.delete(name),
  }),
}));
vi.mock("@/lib/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth")>()),
  requireApiUser: async () => ({ user: await getDb().user.findUniqueOrThrow({ where: { id: session.userId } }), response: null }),
}));
const google = vi.hoisted(() => ({ email: "" }));
vi.mock("jose", async (importOriginal) => ({
  ...(await importOriginal<typeof import("jose")>()),
  createRemoteJWKSet: () => ({}),
  jwtVerify: async () => ({ payload: { email: google.email, email_verified: true, name: "Tester" } }),
}));

import { POST as unlock } from "@/app/api/admin/signup-unlock/route";
import { GET as googleCallback } from "@/app/api/auth/google/callback/route";
import { POST as confirmReferrer } from "@/app/api/auth/signup/referrer/route";
import { POST as signup } from "@/app/api/auth/signup/route";
import { getDb } from "@/lib/db";
import { isReferrerRequired } from "@/lib/signup-referrer";

const db = getDb();
let ip = 0;
const post = (handler: (request: Request) => Promise<Response>, body: unknown) =>
  handler(
    new Request("http://localhost/api", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost", "x-real-ip": `10.1.0.${++ip}` },
      body: JSON.stringify(body),
    }),
  );
const attempt = async (referrer: string, email = "tester@example.com") => {
  const response = await post(confirmReferrer, { email, referrer });
  return { status: response.status, ...(await response.json()) };
};
const failFiveTimes = async () => {
  for (let i = 0; i < 5; i += 1) await attempt("wrong");
};

describe("signup referrer", () => {
  beforeEach(async () => {
    vi.unstubAllEnvs();
    vi.stubEnv("SIGNUP_REFERRERS", "owner@example.com");
    session.cookies.clear();
    await db.auditEvent.deleteMany();
    await db.user.deleteMany();
  });

  it("accepts the short name or the full email", async () => {
    for (const value of ["owner", " OWNER ", "Owner@Example.com"]) expect((await attempt(value)).status).toBe(200);
    for (const value of ["own", "owner@other.com"]) expect((await attempt(value)).status).toBe(403);
  });

  it("locks after five failures, even for the right answer, but only that email", async () => {
    const results = [];
    for (let i = 0; i < 5; i += 1) results.push(await attempt("wrong"));

    expect(results[0].error).toContain("再試 4 次");
    expect(results.map((result) => result.locked)).toEqual([false, false, false, false, true]);
    expect(await attempt("owner", "TESTER@example.com")).toMatchObject({ status: 403, locked: true });
    expect((await attempt("owner", "someone-else@example.com")).status).toBe(200);
  });

  it("does not hand out extra attempts to parallel requests", async () => {
    await Promise.all(Array.from({ length: 9 }, () => attempt("wrong")));
    expect(await db.auditEvent.count({ where: { action: "signup_referrer_failed" } })).toBe(5);
  });

  it("opens again on the next day in Taipei, or when the rows are deleted", async () => {
    await failFiveTimes();
    const midnight = Math.floor((Date.now() + 8 * 3_600_000) / 86_400_000) * 86_400_000 - 8 * 3_600_000;
    await db.auditEvent.updateMany({ data: { createdAt: new Date(midnight - 1000) } });
    expect((await attempt("owner")).status).toBe(200);

    await failFiveTimes();
    await db.auditEvent.deleteMany({ where: { action: "signup_referrer_failed", resourceId: "tester@example.com" } });
    expect((await attempt("owner")).status).toBe(200);
  });

  it("lets only the platform admin give five more attempts", async () => {
    vi.stubEnv("PLATFORM_ADMIN_EMAILS", "owner@example.com");
    const create = (email: string, role: "admin" | "operator") => db.user.create({ data: { email, name: email, passwordHash: "x", role } });
    const [owner, customer] = [await create("owner@example.com", "admin"), await create("customer@example.com", "operator")];
    await failFiveTimes();

    session.userId = customer.id;
    expect((await post(unlock, { email: "tester@example.com" })).status).toBe(403);
    expect((await attempt("owner")).status).toBe(403);

    session.userId = owner.id;
    expect((await post(unlock, { email: "Tester@example.com" })).status).toBe(200);
    expect(await attempt("wrong")).toMatchObject({ locked: false, error: expect.stringContaining("再試 4 次") });
    expect((await attempt("owner")).status).toBe(200);
  });

  it("creates an account only with the right referrer", async () => {
    const account = { name: "Tester", workspaceName: "Shop", email: "tester@example.com", password: "test-password" };
    expect((await post(signup, account)).status).toBe(403);
    expect((await post(signup, { ...account, referrer: "wrong" })).status).toBe(403);
    expect(await db.user.count()).toBe(0);
    expect((await post(signup, { ...account, referrer: "owner" })).status).toBe(200);
  });

  it("applies to new Google accounts but not to existing ones", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    vi.stubGlobal("fetch", async () => Response.json({ id_token: "token" }));
    const login = async (email: string, referrer?: string) => {
      google.email = email;
      session.cookies.set("google_oauth_state", "s");
      if (referrer) session.cookies.set("google_oauth_referrer", referrer);
      return (await googleCallback(new Request("http://localhost/api/auth/google/callback?code=c&state=s"))).headers.get("location");
    };

    expect(await login("new@example.com")).toContain("referrer_required");
    expect(await login("new@example.com", "wrong")).toContain("referrer_invalid");
    expect(await db.user.count()).toBe(0);
    expect(await login("new@example.com", "owner")).toContain("/dashboard");
    expect(await login("new@example.com")).toContain("/dashboard");
  });

  it("closes signup in production when no referrer is configured", async () => {
    vi.stubEnv("SIGNUP_REFERRERS", "");
    expect(isReferrerRequired()).toBe(false);
    vi.stubEnv("NODE_ENV", "production");
    expect(isReferrerRequired()).toBe(true);
    expect((await attempt("owner")).status).toBe(403);
  });
});
