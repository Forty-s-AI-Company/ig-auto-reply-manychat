import { createHmac, timingSafeEqual } from "node:crypto";

export type MetaSignedRequest = { userId: string; issuedAt: Date | null };

/**
 * Verifies the signed_request Meta posts to the deauthorize and data deletion callbacks.
 * Instagram Login and Facebook Login use separate app secrets.
 */
export function parseMetaSignedRequest(signedRequest: unknown): MetaSignedRequest | null {
  if (typeof signedRequest !== "string") return null;
  const [encodedSignature, payload] = signedRequest.split(".");
  if (!encodedSignature || !payload) return null;

  const actual = Buffer.from(encodedSignature, "base64url");
  const valid = [process.env.META_INSTAGRAM_APP_SECRET, process.env.META_APP_SECRET].some((value) => {
    const secret = value?.trim();
    if (!secret) return false;
    const expected = createHmac("sha256", secret).update(payload).digest();
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  });
  if (!valid) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { user_id?: unknown; issued_at?: unknown };
    const userId = typeof data.user_id === "string" || typeof data.user_id === "number" ? String(data.user_id) : "";
    if (!userId) return null;
    return { userId, issuedAt: typeof data.issued_at === "number" ? new Date(data.issued_at * 1000) : null };
  } catch {
    return null;
  }
}
