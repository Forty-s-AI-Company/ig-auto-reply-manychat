import { beforeEach, describe, expect, it, vi } from "vitest";

const pending = vi.hoisted(() => [] as Promise<unknown>[]);
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => Promise<unknown>) => void pending.push(task()),
}));
const mail = vi.hoisted(() => ({ configured: true, send: vi.fn() }));
vi.mock("@/lib/channels/email", () => ({ isSystemEmailConfigured: () => mail.configured, sendSystemEmail: mail.send }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => {}, delete: () => {} }) }));

import { SignJWT } from "jose";
import { POST as confirmReset } from "@/app/api/auth/password-reset/confirm/route";
import { POST as requestReset } from "@/app/api/auth/password-reset/request/route";
import { createSession, getAuthSecret, verifyPassword } from "@/lib/auth";
import { createUserWorkspaceSubscription } from "@/lib/auth-onboarding";
import { getDb } from "@/lib/db";

const db = getDb();
let ip = 0;

function post(handler: (request: Request) => Promise<Response>, body: unknown, clientIp = `10.0.0.${++ip}`) {
  return handler(
    new Request("http://localhost/api/auth/password-reset", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost", "x-real-ip": clientIp },
      body: JSON.stringify(body),
    }),
  );
}

async function requestToken(email: string) {
  expect((await post(requestReset, { email })).status).toBe(200);
  await Promise.all(pending.splice(0));
  const text = String(mail.send.mock.calls.at(-1)?.[0].text);
  return new URLSearchParams(text.match(/\/reset-password#(\S+)/)![1]).get("token")!;
}

const passwordWorks = async (email: string, password: string) =>
  verifyPassword(password, (await db.user.findUniqueOrThrow({ where: { email } })).passwordHash);

describe("password reset", () => {
  let email: string;

  beforeEach(async () => {
    mail.configured = true;
    mail.send.mockReset().mockResolvedValue({});
    await db.user.deleteMany();
    email = `customer-${++ip}@example.com`;
    await createUserWorkspaceSubscription({ email, name: "Customer", workspaceName: "Shop", password: "old-password" });
  });

  it("emails a link that sets a new password once", async () => {
    const token = await requestToken(email.toUpperCase());
    expect(mail.send).toHaveBeenCalledWith(expect.objectContaining({ toEmail: email }));

    expect((await post(confirmReset, { token, password: "new-password" })).status).toBe(200);
    expect(await passwordWorks(email, "new-password")).toBe(true);
    expect(await passwordWorks(email, "old-password")).toBe(false);

    expect((await post(confirmReset, { token, password: "third-password" })).status).toBe(400);
    expect(await passwordWorks(email, "new-password")).toBe(true);
  });

  it("lets only one of two simultaneous uses of a link succeed", async () => {
    const token = await requestToken(email);
    const statuses = await Promise.all(
      ["first-password", "second-password"].map(async (password) => (await post(confirmReset, { token, password })).status),
    );
    expect(statuses.sort()).toEqual([200, 400]);
  });

  it("gives the same answer for an unknown email and sends nothing", async () => {
    const known = await post(requestReset, { email });
    const unknown = await post(requestReset, { email: `nobody-${ip}@example.com` });
    await Promise.all(pending.splice(0));

    expect([unknown.status, await unknown.json()]).toEqual([known.status, await known.json()]);
    expect(mail.send).toHaveBeenCalledTimes(1);
  });

  it("rejects expired, forged and session tokens", async () => {
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    const sign = (secret: Uint8Array, expires: string) =>
      new SignJWT({ fp: "x" }).setProtectedHeader({ alg: "HS256" }).setSubject(user.id).setAudience("password-reset").setExpirationTime(expires).sign(secret);
    const tokens = [
      await sign(getAuthSecret(), "-1m"),
      await sign(new TextEncoder().encode("another-secret-another-secret-1234"), "10m"),
      await sign(getAuthSecret(), "10m"),
      await createSession(user.id),
      "not-a-token",
    ];

    for (const token of tokens) expect((await post(confirmReset, { token, password: "new-password" })).status).toBe(400);
    expect(await passwordWorks(email, "old-password")).toBe(true);
  });

  it("says so when email cannot be sent, and limits repeated requests", async () => {
    mail.configured = false;
    expect((await post(requestReset, { email })).status).toBe(503);

    const statuses = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await post(requestReset, { email: `other-${i}-${ip}@example.com` }, "10.9.9.9")).status);
    expect(statuses).toEqual([503, 503, 503, 503, 503, 429]);
  });

  it("refuses short passwords and requests from other sites", async () => {
    const token = await requestToken(email);
    expect((await post(confirmReset, { token, password: "short" })).status).toBe(400);

    const foreign = await requestReset(
      new Request("http://localhost/api/auth/password-reset/request", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://evil.example" },
        body: JSON.stringify({ email }),
      }),
    );
    expect(foreign.status).toBe(403);
  });
});
