import { getDb } from "@/lib/db";
import { withTimeout } from "@/lib/with-timeout";

const REDIS_PING_TIMEOUT_MS = 2_000;

export type HealthCheckState = "ok" | "degraded" | "down";

export type HealthCheckResult = {
  status: HealthCheckState;
  checks: {
    database: {
      ok: boolean;
    };
    redis: {
      configured: boolean;
      ok: boolean;
      reason?: string;
    };
  };
  timestamp: string;
  service: string;
};

async function pingRedis() {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    return { configured: false, ok: false, reason: "not_configured" as const };
  }

  try {
    const { default: Redis } = await import("ioredis");
    const redis = new Redis(redisUrl, {
      enableReadyCheck: false,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: REDIS_PING_TIMEOUT_MS,
    });
    // The failed ping already reports the outage; without a listener ioredis also
    // logs "Unhandled error event" for every health check while Redis is down.
    redis.on("error", () => {});

    try {
      await withTimeout(redis.ping(), REDIS_PING_TIMEOUT_MS, "health redis ping");
      return { configured: true, ok: true };
    } finally {
      redis.disconnect();
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : "redis_unavailable";
    return { configured: true, ok: false, reason };
  }
}

async function checkDatabase() {
  try {
    const db = getDb();
    await db.$queryRaw`SELECT 1`;
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function getHealthCheckResult(): Promise<HealthCheckResult> {
  const [database, redis] = await Promise.all([checkDatabase(), pingRedis()]);

  const status: HealthCheckState = !database.ok
    ? "down"
    : redis.configured && !redis.ok
      ? "down"
      : redis.configured
        ? "ok"
        : "degraded";

  return {
    status,
    checks: {
      database,
      redis,
    },
    timestamp: new Date().toISOString(),
    service: "inboxpilot",
  };
}

/**
 * Status shown to workspace users on the dashboard. Redis is an optional accelerator:
 * jobs are persisted in the database and rate limits fall back to memory, so a missing
 * Redis is normal and an unreachable one only degrades the service. Only a database
 * outage makes the product unusable. `/api/health` keeps the stricter monitor semantics.
 */
export function getDashboardSystemStatus(result: HealthCheckResult): HealthCheckState {
  if (!result.checks.database.ok) return "down";
  if (result.checks.redis.configured && !result.checks.redis.ok) return "degraded";
  return "ok";
}
