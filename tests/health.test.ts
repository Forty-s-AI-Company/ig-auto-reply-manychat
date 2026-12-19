import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(),
}));

import { GET } from "@/app/api/health/route";
import { getDb } from "@/lib/db";
import { getDashboardSystemStatus, getHealthCheckResult, type HealthCheckResult } from "@/lib/health";

const mockedGetDb = vi.mocked(getDb);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("health check", () => {
  it("returns degraded when redis is not configured", async () => {
    vi.stubEnv("REDIS_URL", "");
    const queryRaw = vi.fn().mockResolvedValue([{ "?column?": 1 }]);
    mockedGetDb.mockReturnValue({ $queryRaw: queryRaw } as never);

    const result = await getHealthCheckResult();

    expect(result.status).toBe("degraded");
    expect(result.checks.database.ok).toBe(true);
    expect(result.checks.redis.configured).toBe(false);
    expect(queryRaw).toHaveBeenCalledTimes(1);
  });

  it("treats a whitespace-only REDIS_URL as not configured", async () => {
    vi.stubEnv("REDIS_URL", " ");
    mockedGetDb.mockReturnValue({ $queryRaw: vi.fn().mockResolvedValue([]) } as never);

    const result = await getHealthCheckResult();

    expect(result.status).toBe("degraded");
    expect(result.checks.redis).toEqual({ configured: false, ok: false, reason: "not_configured" });
  });

  it("reports an unreachable redis quickly without unhandled error events", async () => {
    vi.stubEnv("REDIS_URL", "redis://127.0.0.1:1");
    mockedGetDb.mockReturnValue({ $queryRaw: vi.fn().mockResolvedValue([]) } as never);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const startedAt = Date.now();
    const result = await getHealthCheckResult();

    expect(Date.now() - startedAt).toBeLessThan(3_000);
    expect(result.status).toBe("down");
    expect(result.checks.redis.configured).toBe(true);
    expect(result.checks.redis.ok).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(consoleError.mock.calls.flat().join(" ")).not.toContain("Unhandled error event");
    consoleError.mockRestore();
  });

  it("returns down when the database is unavailable", async () => {
    vi.stubEnv("REDIS_URL", "");
    const queryRaw = vi.fn().mockRejectedValue(new Error("database unavailable"));
    mockedGetDb.mockReturnValue({ $queryRaw: queryRaw } as never);

    const result = await getHealthCheckResult();

    expect(result.status).toBe("down");
    expect(result.checks.database.ok).toBe(false);
  });

  it("exposes request and health headers from the route", async () => {
    vi.stubEnv("REDIS_URL", "");
    mockedGetDb.mockReturnValue({ $queryRaw: vi.fn().mockResolvedValue([{ "?column?": 1 }]) } as never);

    const response = await GET(new Request("http://localhost:3041/api/health"));

    expect(response.status).toBe(200);
    expect(response.headers.get("x-health-status")).toBe("degraded");
    expect(response.headers.get("x-request-id")).toBeTruthy();
  });
});

describe("dashboard system status", () => {
  const base = (database: boolean, redis: HealthCheckResult["checks"]["redis"]): HealthCheckResult => ({
    status: "ok",
    checks: { database: { ok: database }, redis },
    timestamp: new Date(0).toISOString(),
    service: "inboxpilot",
  });

  it("is ok when the database works and Redis is not configured", () => {
    expect(getDashboardSystemStatus(base(true, { configured: false, ok: false, reason: "not_configured" }))).toBe("ok");
  });

  it("is degraded, not down, when a configured Redis is unreachable", () => {
    expect(getDashboardSystemStatus(base(true, { configured: true, ok: false, reason: "timeout" }))).toBe("degraded");
  });

  it("is down when the database is unavailable", () => {
    expect(getDashboardSystemStatus(base(false, { configured: true, ok: true }))).toBe("down");
  });
});
