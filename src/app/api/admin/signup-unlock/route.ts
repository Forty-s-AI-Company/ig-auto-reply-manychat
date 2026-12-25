import { NextResponse } from "next/server";
import { requireAdminApiUser } from "@/lib/admin-auth";
import { unlockSignupReferrer } from "@/lib/signup-referrer";
import { passwordResetRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const auth = await requireAdminApiUser(request);
  if (auth.response) return auth.response;

  const parsed = passwordResetRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "請輸入有效的 Email。" }, { status: 400 });

  await unlockSignupReferrer(parsed.data.email, auth.user.id);
  return NextResponse.json({ ok: true });
}
