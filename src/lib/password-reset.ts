import { createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { getAuthSecret, hashPassword } from "@/lib/auth";
import { getDb } from "@/lib/db";

const AUDIENCE = "password-reset";
export const PASSWORD_RESET_TTL_MINUTES = 30;

/** Ties a link to the current password, so it stops working once the password changes. */
function passwordFingerprint(passwordHash: string) {
  return createHash("sha256").update(passwordHash).digest("base64url");
}

export async function createPasswordResetToken(user: { id: string; passwordHash: string }) {
  return new SignJWT({ fp: passwordFingerprint(user.passwordHash) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${PASSWORD_RESET_TTL_MINUTES}m`)
    .sign(getAuthSecret());
}

/** Returns the user id, or null when the link is invalid, expired or already used. */
export async function resetPasswordWithToken(token: string, newPassword: string) {
  let userId: string | undefined;
  let fingerprint: unknown;
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), { audience: AUDIENCE, algorithms: ["HS256"] });
    userId = payload.sub;
    fingerprint = payload.fp;
  } catch {
    return null;
  }
  if (!userId) return null;

  const db = getDb();
  const user = await db.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!user || passwordFingerprint(user.passwordHash) !== fingerprint) return null;

  // Matching on the old hash lets only one of two simultaneous uses succeed.
  const updated = await db.user.updateMany({
    where: { id: userId, passwordHash: user.passwordHash },
    data: { passwordHash: await hashPassword(newPassword) },
  });
  return updated.count === 1 ? userId : null;
}
