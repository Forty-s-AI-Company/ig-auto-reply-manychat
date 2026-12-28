import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { findUnavailablePostIds } from "@/lib/instagram/comments-sync";
import { getCurrentWorkspaceId } from "@/lib/workspaces";

/** Posts that running automations wait on but Instagram no longer returns, so nothing can trigger. */
export async function GET() {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  return NextResponse.json({ postIds: await findUnavailablePostIds(await getCurrentWorkspaceId()) });
}
