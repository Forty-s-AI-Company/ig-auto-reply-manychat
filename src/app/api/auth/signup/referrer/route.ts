import { NextResponse } from "next/server";
import { assertRateLimit, assertSameOriginRequest, getClientIp } from "@/lib/security";
import { checkSignupReferrer } from "@/lib/signup-referrer";
import { signupReferrerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const originFailure = assertSameOriginRequest(request);
  if (originFailure) return originFailure;

  const actorIp = getClientIp(request);
  // Attempts are counted per email; this stops one visitor from trying many emails.
  const rateLimitFailure = await assertRateLimit({ key: `signup-referrer:${actorIp}`, limit: 30, windowMs: 24 * 60 * 60 * 1000 });
  if (rateLimitFailure) return rateLimitFailure;

  const parsed = signupReferrerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "請先填寫有效的 Email 和推薦人。" }, { status: 400 });

  const result = await checkSignupReferrer({ ...parsed.data, actorIp });
  return result.ok
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: result.error, locked: result.locked }, { status: 403 });
}
