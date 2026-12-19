import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function normalizePrismaPoolUrl(name: "DATABASE_URL" | "DIRECT_URL") {
  const value = process.env[name];
  if (!value) return;

  try {
    const url = new URL(value);
    const isPostgres = url.protocol === "postgresql:" || url.protocol === "postgres:";
    const isSupabasePooler = url.hostname.includes(".pooler.supabase.com");
    if (!isPostgres || !isSupabasePooler) return;

    const defaultConnectionLimit = process.env.NODE_ENV === "production" ? "5" : "10";
    url.searchParams.set("connection_limit", process.env.PRISMA_CONNECTION_LIMIT || defaultConnectionLimit);
    const currentTimeout = Number(url.searchParams.get("pool_timeout") || "0");
    if (!currentTimeout || currentTimeout < 60) {
      url.searchParams.set("pool_timeout", "60");
    }

    process.env[name] = url.toString();
  } catch {
    // Keep the original value so Prisma can report configuration errors.
  }
}

/**
 * Unit tests wipe whole tables, so under Vitest only an isolated `test_*` schema
 * (created per run by scripts/run-tests.mjs) may be used. This stops a test that
 * reloads .env.local, or a shell that exports DATABASE_URL, from wiping a dev,
 * staging or production database.
 */
export function assertIsolatedTestDatabase(databaseUrl = process.env.DATABASE_URL) {
  if (!process.env.VITEST) return;

  let schema: string | null = null;
  try {
    schema = databaseUrl ? new URL(databaseUrl).searchParams.get("schema") : null;
  } catch {
    schema = null;
  }

  if (!schema?.startsWith("test_")) {
    throw new Error(
      "Refusing to connect: under Vitest DATABASE_URL must use an isolated ?schema=test_* (run tests with `npm test`).",
    );
  }
}

export function getDb() {
  if (!globalForPrisma.prisma) {
    assertIsolatedTestDatabase();
    normalizePrismaPoolUrl("DATABASE_URL");
    normalizePrismaPoolUrl("DIRECT_URL");
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }

  return globalForPrisma.prisma;
}

export type DbClient = ReturnType<typeof getDb>;
