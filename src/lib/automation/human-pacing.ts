const JITTER_MS = 1000;
/** Even with the delay switched off, replies to comments are never sent back to back. */
const MIN_COMMENT_GAP_MS = 1000;
export const MAX_PUBLIC_REPLIES = 10;

/** The configured delay, moved by up to a second either way so replies do not land on a fixed beat. */
export function humanDelayMs(seconds: number) {
  if (!(seconds > 0)) return 0;
  return Math.max(0, Math.round(seconds * 1000 + (Math.random() * 2 - 1) * JITTER_MS));
}

/** How long one comment waits after it arrives, and after the previous comment was answered. */
export function commentGapMs(seconds: number) {
  return seconds > 0 ? humanDelayMs(seconds) : MIN_COMMENT_GAP_MS + Math.round(Math.random() * JITTER_MS);
}

/** All public replies to choose from. Automations saved before there could be several have one text. */
export function publicReplyOptions(config: { publicReplyTexts?: unknown; publicReplyText?: unknown }) {
  const list = Array.isArray(config.publicReplyTexts) ? config.publicReplyTexts : [];
  const texts = list.map((text) => String(text ?? "").trim()).filter(Boolean);
  if (texts.length) return [...new Set(texts)].slice(0, MAX_PUBLIC_REPLIES);
  const single = String(config.publicReplyText ?? "").trim();
  return single ? [single] : [];
}

/** A random reply, never the same one twice in a row when there is a choice. */
export function pickPublicReply(options: string[], previous?: string) {
  const candidates = options.length > 1 ? options.filter((text) => text !== previous) : options;
  return candidates[Math.floor(Math.random() * candidates.length)] || "";
}
