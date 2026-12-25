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
    // Also polls Instagram comments: Meta only sends comment webhooks after App Review.
    batch = await processDueJobs(limit);
    processed += batch;
  } while (batch === limit && Date.now() - startedAt < TIME_BUDGET_MS);

  return Response.json({
    ok: true,
    processed,
    processedAt: new Date().toISOString(),
  });
}
