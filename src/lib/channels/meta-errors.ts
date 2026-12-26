const MINUTE = 60_000;
const DEFAULT_PAUSE_MS = 15 * MINUTE;
const MAX_PAUSE_MS = 60 * MINUTE;

/** Meta's codes for "too many calls": app, user, page, custom, Instagram and Messenger limits. */
const RATE_LIMIT_CODES = new Set([4, 17, 32, 613, 80002, 80006]);

/** Meta refused the call because of a limit, so nothing was sent and it is safe to try again later. */
export class MetaRateLimitError extends Error {
  constructor(
    message: string,
    readonly retryAfterMs: number,
  ) {
    super(message);
    this.name = "MetaRateLimitError";
  }
}

/** Messages that waited longer than this are dropped: Meta takes private replies for 7 days after a comment. */
export const MAX_RATE_LIMIT_WAIT_MS = 6.5 * 24 * 60 * MINUTE;

function pauseFromHeaders(headers: Headers) {
  try {
    const usage = JSON.parse(headers.get("x-business-use-case-usage") || "{}") as Record<string, Array<{ estimated_time_to_regain_access?: number }>>;
    const minutes = Math.max(0, ...Object.values(usage).flat().map((item) => Number(item?.estimated_time_to_regain_access) || 0));
    if (minutes > 0) return minutes * MINUTE;
  } catch {
    // An unreadable header only means the default pause is used.
  }
  const seconds = Number(headers.get("retry-after"));
  return seconds > 0 ? seconds * 1000 : DEFAULT_PAUSE_MS;
}

export function isRateLimited(response: Response, data: { error?: { code?: number } } | null) {
  return response.status === 429 || RATE_LIMIT_CODES.has(Number(data?.error?.code));
}

/** Throws the right error when a Graph API call failed; returns quietly when it worked. */
export function assertMetaResponse(response: Response, data: { error?: { message?: string; code?: number } } | null, fallback: string) {
  if (response.ok && !data?.error) return;
  const message = data?.error?.message || fallback;
  if (isRateLimited(response, data)) {
    throw new MetaRateLimitError(message, Math.min(MAX_PAUSE_MS, Math.max(MINUTE, pauseFromHeaders(response.headers))));
  }
  throw new Error(message);
}
