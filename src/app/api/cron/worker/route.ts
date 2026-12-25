import { processDueJobs } from "@/lib/jobs";
import { getCronAuthFailure } from "@/lib/security";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

// The cron fires every minute; stop picking up new batches before the next run starts.
const TIME_BUDGET_MS = 45_000;

export async function GET(request: Request) {
  const authFailure = getCronAuthFailure(request);
  if (authFailure) return authFailure;

  const requestedLimit = Number(new URL(request.url).searchParams.get("limit") || "25");
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(Math.trunc(requestedLimit), 1), 100) : 25;
  const startedAt = Date.now();
  let processed = 0;
  let batch: number;
  do {
    // Comments arrive through the Meta webhook. Polling here would reply to every older
    // unseen comment on the selected posts, so only the long-running worker does it.
    batch = await processDueJobs(limit, { syncComments: false });
    processed += batch;
  } while (batch === limit && Date.now() - startedAt < TIME_BUDGET_MS);

  return Response.json({
    ok: true,
    processed,
    processedAt: new Date().toISOString(),
  });
}
