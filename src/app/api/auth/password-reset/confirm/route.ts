import { NextResponse } from "next/server";
import { recordAuditEvent } from "@/lib/audit";
import { resetPasswordWithToken } from "@/lib/password-reset";
import { assertRateLimit, assertSameOriginRequest, getClientIp } from "@/lib/security";
import { passwordResetConfirmSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const originFailure = assertSameOriginRequest(request);
  if (originFailure) return originFailure;

  const actorIp = getClientIp(request);
  const rateLimitFailure = await assertRateLimit({
    key: `password-reset-confirm:${actorIp}`,
    limit: 10,
    windowMs: 60 * 60 * 1000,
  });
  if (rateLimitFailure) return rateLimitFailure;

  const parsed = passwordResetConfirmSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "新密碼至少需要 8 個字元。" }, { status: 400 });

  const userId = await resetPasswordWithToken(parsed.data.token, parsed.data.password);
  if (!userId) {
    return NextResponse.json({ error: "這個連結已失效或已使用過，請重新申請。" }, { status: 400 });
  }

  await recordAuditEvent({
    action: "password_reset_completed",
    resourceType: "auth",
    resourceId: userId,
    userId,
    actorIp,
    userAgent: request.headers.get("user-agent"),
  });
  return NextResponse.json({ ok: true });
}
