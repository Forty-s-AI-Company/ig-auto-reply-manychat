const LABELS: Record<string, string> = { image: "[圖片]", video: "[影片]", audio: "[語音訊息]", file: "[檔案]", story_mention: "[限時動態提及]", share: "[分享內容]", ig_reel: "[Reels]", reel: "[Reels]", template: "[按鈕卡片]" };

/** The first attachment of a stored Instagram message payload. */
export function readInstagramAttachment(payload: unknown) {
  const attachments = (payload as { message?: { attachments?: unknown } } | null)?.message?.attachments;
  const first = Array.isArray(attachments) ? (attachments[0] as { type?: unknown; payload?: { url?: unknown } } | undefined) : undefined;
  if (!first) return null;
  const type = typeof first.type === "string" ? first.type : "";
  return { type, url: typeof first.payload?.url === "string" ? first.payload.url : null, label: LABELS[type] || "[非文字訊息]" };
}

type CardElement = { title?: unknown; subtitle?: unknown; buttons?: unknown };
type CardPayload = CardElement & { text?: unknown; elements?: unknown; generic?: { elements?: unknown }; button?: { text?: unknown; buttons?: unknown } };

const asText = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/**
 * What a card with buttons says, for showing it only. It is not stored as the message text, because
 * another account's bot could then trigger a keyword automation.
 */
export function readInstagramCard(payload: unknown) {
  const attachments = (payload as { message?: { attachments?: unknown } } | null)?.message?.attachments;
  const first = Array.isArray(attachments) ? (attachments[0] as { type?: unknown; payload?: CardPayload } | undefined) : undefined;
  if (first?.type !== "template" || !first.payload) return null;
  const card = first.payload;
  const list = card.generic?.elements ?? card.elements;
  const elements = (Array.isArray(list) ? list : []) as CardElement[];
  const lines = [asText(card.text), asText(card.button?.text), ...elements.flatMap((element) => [asText(element?.title), asText(element?.subtitle)])];
  const buttons = [card.buttons, card.button?.buttons, ...elements.map((element) => element?.buttons)]
    .flatMap((group) => (Array.isArray(group) ? group : []))
    .map((button) => asText((button as { title?: unknown } | null)?.title))
    .filter(Boolean);
  const text = lines.filter(Boolean).join("\n");
  return text || buttons.length ? { text, buttons } : null;
}
