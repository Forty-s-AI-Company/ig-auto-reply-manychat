import { after, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { drainCommentReplies } from "@/lib/instagram/comment-queue";
import { getSafeInstagramCommentSyncError, syncInstagramCommentsFromActiveAutomations } from "@/lib/instagram/comments-sync";
import { getCurrentWorkspaceId } from "@/lib/workspaces";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST() {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  try {
    const results = await syncInstagramCommentsFromActiveAutomations({ workspaceId: await getCurrentWorkspaceId() });
    if (results.some((result) => result.status === "processed")) after(() => drainCommentReplies({ budgetMs: 55_000 }));
    return NextResponse.json({
      ok: true,
      processed: results.filter((result) => result.status === "processed").length,
      duplicated: results.filter((result) => result.status === "duplicated").length,
      ignored: results.filter((result) => result.status === "ignored").length,
      results,
    });
  } catch (error) {
    return NextResponse.json(
      { error: getSafeInstagramCommentSyncError(error) },
      { status: 400 },
    );
  }
}
