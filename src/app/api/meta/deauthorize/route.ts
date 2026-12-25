import { NextResponse } from "next/server";
import { revokeMetaAccount } from "@/lib/meta-account-removal";
import { parseMetaSignedRequest } from "@/lib/meta-signed-request";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const payload = parseMetaSignedRequest(formData?.get("signed_request"));
  if (!payload) return NextResponse.json({ error: "Invalid signed_request." }, { status: 400 });

  await revokeMetaAccount(payload.userId, payload.issuedAt);
  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
