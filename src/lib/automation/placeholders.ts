/** Placeholders the automation engine fills in when it sends a message. */
export const SUPPORTED_MESSAGE_PLACEHOLDERS = ["demo_link"] as const;

/**
 * Template messages ship with placeholders such as {{faq_link}} that the user must replace.
 * Returns the ones the engine cannot fill, so they are never sent to customers verbatim.
 */
export function findUnfilledPlaceholders(text: string) {
  const supported: readonly string[] = SUPPORTED_MESSAGE_PLACEHOLDERS;
  const found = new Set<string>();
  for (const match of String(text || "").matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g)) {
    if (!supported.includes(match[1])) found.add(`{{${match[1]}}}`);
  }
  return [...found];
}
