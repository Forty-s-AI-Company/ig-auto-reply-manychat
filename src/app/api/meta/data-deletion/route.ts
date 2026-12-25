import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/app-url";
import { deleteMetaAccountData } from "@/lib/meta-account-removal";
import { parseMetaSignedRequest } from "@/lib/meta-signed-request";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const payload = parseMetaSignedRequest(formData?.get("signed_request"));
  if (!payload) return NextResponse.json({ error: "Invalid signed_request." }, { status: 400 });

  // Meta shows this code to the user, so it must not contain their id.
  const confirmationCode = `del-${randomUUID()}`;
  await deleteMetaAccountData(payload.userId, confirmationCode);

  return NextResponse.json({
    url: `${getAppUrl(request)}/data-deletion?confirmation_code=${confirmationCode}`,
    confirmation_code: confirmationCode,
  });
}

export async function GET(request: Request) {
  return NextResponse.redirect(`${getAppUrl(request)}/data-deletion`);
}
