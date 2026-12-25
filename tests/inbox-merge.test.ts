import { describe, expect, it } from "vitest";
import { mergeConversations, oldestActivity } from "@/lib/inbox-merge";

const message = (id: string, minute: number) => ({ id, createdAt: `2026-01-01T00:${String(minute).padStart(2, "0")}:00.000Z` });

describe("inbox merging", () => {
  it("adds new messages without losing history that was already loaded", () => {
    const current = [{ id: "a", unreadCount: 0, messages: [message("1", 1), message("2", 2), message("3", 3)] }];
    const [merged] = mergeConversations(current, [{ id: "a", unreadCount: 1, messages: [message("3", 3), message("4", 4)] }]);

    expect(merged.messages.map((item) => item.id)).toEqual(["1", "2", "3", "4"]);
    expect(merged.unreadCount).toBe(1);
  });

  it("adds unknown conversations and keeps ones missing from the page", () => {
    const merged = mergeConversations([{ id: "old", messages: [] }], [{ id: "new", messages: [] }]);
    expect(merged.map((item) => item.id).sort()).toEqual(["new", "old"]);
  });

  it("finds where the next page starts", () => {
    expect(oldestActivity([{ lastMessageAt: "2026-02-01T00:00:00.000Z" }, { lastMessageAt: "2026-01-01T00:00:00.000Z" }, {}])).toBe("2026-01-01T00:00:00.000Z");
    expect(oldestActivity([])).toBeUndefined();
  });
});
