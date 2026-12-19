import { afterEach, describe, expect, it, vi } from "vitest";

// Regression: Redis clients used maxRetriesPerRequest: null, so when REDIS_URL
// pointed at an unreachable host every rate-limited request (e.g. the Meta
// webhook) and every queue mirror hung forever instead of falling back.

const never = () => new Promise<never>(() => {});

describe("Redis fail-fast fallbacks", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.doUnmock("ioredis");
    vi.doUnmock("bullmq");
    vi.resetModules();
  });

  it("falls back to in-memory rate limits when Redis is unreachable", async () => {
    vi.stubEnv("REDIS_URL", "redis://127.0.0.1:1");
    vi.resetModules();
    const { assertRateLimit } = await import("@/lib/security");

    const startedAt = Date.now();
    const result = await assertRateLimit({ key: `redis-down:${Date.now()}`, limit: 5, windowMs: 60_000 });

    expect(result).toBeNull();
    expect(Date.now() - startedAt).toBeLessThan(3_000);
  });

  it("times out a stalled Redis check and still enforces the local limit", async () => {
    vi.stubEnv("REDIS_URL", "redis://stalled.example:6379");
    vi.doMock("ioredis", () => ({
      default: class {
        on() {
          return this;
        }
        eval() {
          return never();
        }
      },
    }));
    vi.resetModules();
    const { assertRateLimit } = await import("@/lib/security");
    const key = `redis-stalled:${Date.now()}`;

    const startedAt = Date.now();
    const first = await assertRateLimit({ key, limit: 1, windowMs: 60_000 });
    const second = await assertRateLimit({ key, limit: 1, windowMs: 60_000 });

    expect(first).toBeNull();
    expect(second?.status).toBe(429);
    expect(Date.now() - startedAt).toBeLessThan(5_000);
  });

  it("does not block enqueueing when the external queue stalls", async () => {
    vi.stubEnv("REDIS_URL", "redis://stalled.example:6379");
    const queueOptions: unknown[] = [];
    vi.doMock("bullmq", () => ({
      Queue: class {
        constructor(_name: string, options: unknown) {
          queueOptions.push(options);
        }
        on() {
          return this;
        }
        add() {
          return never();
        }
      },
    }));
    vi.resetModules();
    const { mirrorJobToExternalQueue } = await import("@/lib/queue");

    const startedAt = Date.now();
    const mirrored = await mirrorJobToExternalQueue({ id: "job_1", type: "inbound_automation", runAt: new Date() });

    expect(mirrored).toBe(false);
    expect(Date.now() - startedAt).toBeLessThan(5_000);
    expect(queueOptions[0]).toMatchObject({
      connection: { maxRetriesPerRequest: 1, enableOfflineQueue: false },
    });
  });
});
