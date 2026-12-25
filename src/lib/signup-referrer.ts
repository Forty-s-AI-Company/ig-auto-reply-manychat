import { getDb } from "@/lib/db";

export const MAX_REFERRER_ATTEMPTS = 5;
const FAILED = "signup_referrer_failed";
const UNLOCKED = "signup_referrer_unlocked";
const TAIPEI_OFFSET_MS = 8 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type ReferrerResult = { ok: true } | { ok: false; locked: boolean; error: string };

function allowedReferrers() {
  return (process.env.SIGNUP_REFERRERS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

/** In production a missing setting closes signup instead of opening it to everyone. */
export function isReferrerRequired() {
  return allowedReferrers().length > 0 || process.env.NODE_ENV === "production";
}

/** The part before "@" is enough, so people can type a short name. */
function matchesReferrer(input: string) {
  const value = input.trim().toLowerCase();
  return allowedReferrers().some((email) => value === email || value === email.split("@")[0]);
}

function startOfTaipeiDay(now = Date.now()) {
  return new Date(Math.floor((now + TAIPEI_OFFSET_MS) / DAY_MS) * DAY_MS - TAIPEI_OFFSET_MS);
}

/**
 * Checks the referrer for someone signing up with this email. Failures are AuditEvent rows, so
 * deleting an email's "signup_referrer_failed" rows in the database also unlocks it.
 */
export async function checkSignupReferrer(input: { email: string; referrer: string; actorIp?: string | null }): Promise<ReferrerResult> {
  if (!isReferrerRequired()) return { ok: true };
  const email = input.email.trim().toLowerCase();

  return getDb().$transaction(async (tx) => {
    // One attempt at a time per email, so parallel requests cannot get extra tries.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`signup-referrer:${email}`}))`;
    const unlocked = await tx.auditEvent.findFirst({
      where: { action: UNLOCKED, resourceId: email, createdAt: { gte: startOfTaipeiDay() } },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    });
    const failures = await tx.auditEvent.count({
      where: { action: FAILED, resourceId: email, createdAt: unlocked ? { gt: unlocked.createdAt } : { gte: startOfTaipeiDay() } },
    });

    const lockedMessage = `已失敗 ${MAX_REFERRER_ATTEMPTS} 次，請明天再試，或聯絡推薦人協助解鎖。`;
    if (failures >= MAX_REFERRER_ATTEMPTS) return { ok: false, locked: true, error: lockedMessage };
    if (matchesReferrer(input.referrer)) return { ok: true };

    await tx.auditEvent.create({
      data: { action: FAILED, resourceType: "auth", resourceId: email, success: false, actorIp: input.actorIp ?? null, metadataJson: {} },
    });
    const remaining = MAX_REFERRER_ATTEMPTS - failures - 1;
    return remaining > 0
      ? { ok: false, locked: false, error: `推薦人不正確，今天還可以再試 ${remaining} 次。` }
      : { ok: false, locked: true, error: lockedMessage };
  });
}

/** Gives this email five new attempts. */
export async function unlockSignupReferrer(email: string, userId: string) {
  await getDb().auditEvent.create({
    data: { action: UNLOCKED, resourceType: "auth", resourceId: email.trim().toLowerCase(), userId, metadataJson: {} },
  });
}
