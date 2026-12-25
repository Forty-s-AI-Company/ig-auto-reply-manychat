import { beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ userId: "" }));
vi.mock("@/lib/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth")>()),
  requireApiUser: async () => ({
    user: await getDb().user.findUniqueOrThrow({ where: { id: session.userId } }),
    response: null,
  }),
}));

import { GET as listAffiliates } from "@/app/api/admin/affiliates/route";
import { GET as listPayouts } from "@/app/api/admin/payouts/route";
import { createUserWorkspaceSubscription } from "@/lib/auth-onboarding";
import { getDb } from "@/lib/db";
import { isPlatformAdmin } from "@/lib/platform-admin";

const db = getDb();

async function signUp(email: string) {
  const user = await createUserWorkspaceSubscription({ email, name: "Customer", workspaceName: "Shop", password: "test-password" });
  session.userId = user.id;
  return db.user.findUniqueOrThrow({ where: { id: user.id }, include: { workspaces: true } });
}

describe("platform admin access", () => {
  beforeEach(async () => {
    vi.unstubAllEnvs();
    vi.stubEnv("PLATFORM_ADMIN_EMAILS", "");
    vi.stubEnv("ADMIN_EMAIL", "owner@example.com");
    await db.user.deleteMany();
  });

  it("does not make a new customer a platform admin", async () => {
    const user = await signUp("customer@example.com");

    expect(user.role).toBe("operator");
    expect(user.workspaces).toEqual([expect.objectContaining({ role: "admin" })]);
    expect((await listAffiliates()).status).toBe(403);
    expect((await listPayouts()).status).toBe(403);
  });

  it("blocks customers who signed up while signup still stored role admin", async () => {
    const user = await signUp("early-customer@example.com");
    await db.user.update({ where: { id: user.id }, data: { role: "admin" } });

    expect((await listPayouts()).status).toBe(403);
  });

  it("does not grant access to someone who signs up with a configured admin email", async () => {
    await signUp("owner@example.com");
    expect((await listPayouts()).status).toBe(403);
  });

  it("still lets the owner in", async () => {
    const user = await signUp("owner@example.com");
    await db.user.update({ where: { id: user.id }, data: { role: "admin" } });

    expect((await listPayouts()).status).toBe(200);
  });

  it("uses the explicit list when it is set and allows nobody when nothing is configured", () => {
    const owner = { email: "Owner@example.com", role: "admin" as const };
    expect(isPlatformAdmin(owner)).toBe(true);

    vi.stubEnv("PLATFORM_ADMIN_EMAILS", "ops@example.com, second@example.com");
    expect(isPlatformAdmin(owner)).toBe(false);
    expect(isPlatformAdmin({ email: "second@example.com", role: "admin" })).toBe(true);

    vi.stubEnv("PLATFORM_ADMIN_EMAILS", "");
    vi.stubEnv("ADMIN_EMAIL", "");
    expect(isPlatformAdmin(owner)).toBe(false);
    expect(isPlatformAdmin(null)).toBe(false);
  });
});
