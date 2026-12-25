const LABELS: Record<string, string> = { image: "[圖片]", video: "[影片]", audio: "[語音訊息]", file: "[檔案]", story_mention: "[限時動態提及]", share: "[分享內容]", ig_reel: "[Reels]", reel: "[Reels]" };

/** The first attachment of a stored Instagram message payload. */
export function readInstagramAttachment(payload: unknown) {
  const attachments = (payload as { message?: { attachments?: unknown } } | null)?.message?.attachments;
  const first = Array.isArray(attachments) ? (attachments[0] as { type?: unknown; payload?: { url?: unknown } } | undefined) : undefined;
  if (!first) return null;
  const type = typeof first.type === "string" ? first.type : "";
  return { type, url: typeof first.payload?.url === "string" ? first.payload.url : null, label: LABELS[type] || "[非文字訊息]" };
}
