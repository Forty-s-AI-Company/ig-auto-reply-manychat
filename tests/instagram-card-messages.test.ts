import { describe, expect, it } from "vitest";
import { readInstagramAttachment, readInstagramCard } from "@/lib/instagram/attachments";

const payload = (card: unknown) => ({ message: { attachments: [{ type: "template", payload: card }] } });

describe("Instagram cards with buttons", () => {
  it("shows the text and button titles of a card", () => {
    const card = payload({ generic: { elements: [{ title: "這是你的內容", subtitle: "點下方領取", buttons: [{ type: "web_url", title: "領取", url: "https://example.test" }] }] } });
    expect(readInstagramCard(card)).toEqual({ text: "這是你的內容\n點下方領取", buttons: ["領取"] });
  });

  it("stores a fixed label, so another bot's card cannot trigger a keyword automation", () => {
    expect(readInstagramAttachment(payload({ generic: { elements: [{ title: "測試連結" }] } }))?.label).toBe("[按鈕卡片]");
  });

  it("ignores other messages and malformed cards", () => {
    for (const value of [null, {}, { message: { attachments: [{ type: "image", payload: { url: "https://example.test/a.jpg" } }] } }, payload(null), payload({ generic: { elements: [null, { title: 5, buttons: "x" }] } })]) {
      expect(readInstagramCard(value)).toBeNull();
    }
  });
});
