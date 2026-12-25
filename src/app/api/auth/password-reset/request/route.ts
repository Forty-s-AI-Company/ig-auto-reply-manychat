import { after, NextResponse } from "next/server";
import { getAppUrl } from "@/lib/app-url";
import { recordAuditEvent } from "@/lib/audit";
import { isSystemEmailConfigured, sendSystemEmail } from "@/lib/channels/email";
import { getDb } from "@/lib/db";
import { createPasswordResetToken, PASSWORD_RESET_TTL_MINUTES } from "@/lib/password-reset";
import { assertRateLimit, assertSameOriginRequest, getClientIp } from "@/lib/security";
import { passwordResetRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";

async function sendResetEmail(input: { email: string; appUrl: string; actorIp: string; userAgent: string | null }) {
  const db = getDb();
  const user =
    (await db.user.findUnique({ where: { email: input.email } })) ||
    (await db.user.findUnique({ where: { email: input.email.toLowerCase() } }));
  if (!user) return;

  let success = true;
  try {
    // The token goes after "#", which browsers do not send to servers, to keep it out of access logs.
    const link = `${input.appUrl}/reset-password#token=${await createPasswordResetToken(user)}`;
    await sendSystemEmail({
      toEmail: user.email,
      subject: "重設您的 InboxPilot 密碼",
      text: [
        "您好，",
        "",
        `我們收到重設 InboxPilot 密碼的要求。請在 ${PASSWORD_RESET_TTL_MINUTES} 分鐘內開啟以下連結設定新密碼：`,
        "",
        link,
        "",
        "這個連結只能使用一次。如果您沒有提出要求，請忽略這封信，您的密碼不會改變。",
      ].join("\n"),
    });
  } catch (error) {
    success = false;
    console.error("[password-reset] email failed", error instanceof Error ? error.message : "unknown error");
  }

  await recordAuditEvent({
    action: "password_reset_requested",
    resourceType: "auth",
    resourceId: user.id,
    userId: user.id,
    actorIp: input.actorIp,
    userAgent: input.userAgent,
    success,
  });
}

export async function POST(request: Request) {
  const originFailure = assertSameOriginRequest(request);
  if (originFailure) return originFailure;

  const parsed = passwordResetRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "請輸入有效的 Email。" }, { status: 400 });

  const actorIp = getClientIp(request);
  const { email } = parsed.data;
  for (const key of [`password-reset:ip:${actorIp}`, `password-reset:email:${email.toLowerCase()}`]) {
    const rateLimitFailure = await assertRateLimit({ key, limit: 5, windowMs: 60 * 60 * 1000 });
    if (rateLimitFailure) return rateLimitFailure;
  }

  if (!isSystemEmailConfigured()) {
    return NextResponse.json({ error: "目前無法寄送重設密碼信，請改用 Google 登入或聯絡客服。" }, { status: 503 });
  }

  // Runs after the response, so neither the answer nor its timing shows whether the account exists.
  const input = { email, appUrl: getAppUrl(request), actorIp, userAgent: request.headers.get("user-agent") };
  after(() => sendResetEmail(input));
  return NextResponse.json({ ok: true });
}
