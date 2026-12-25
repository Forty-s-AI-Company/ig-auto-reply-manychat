import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync("src/components/SegmentsClient.tsx", "utf8");

describe("segments light-theme polish", () => {
  it("keeps the Segments surface aligned with the light dashboard UI", () => {
    expect(source).toContain("ip-card");
    expect(source).toContain("border-[var(--ip-border)]");
    expect(source).toContain("bg-white");
    expect(source).toContain("text-[var(--text-primary)]");

    expect(source).not.toMatch(
      /bg-zinc-9|bg-zinc-8|border-zinc-8|border-zinc-7|text-zinc-100|text-zinc-200|text-zinc-300|text-cyan-200|bg-cyan-500|hover:bg-cyan-400/,
    );
  });

  it("keeps editable filters accessible enough for a SaaS settings form", () => {
    expect(source).toContain('name="segment-name"');
    expect(source).toContain('name="segment-search"');
    expect(source).toContain('name="segment-tag"');
    expect(source).toContain('name="segment-last-inbound-days"');
    expect(source).toContain('role="alert"');
    expect(source).toContain("focus-visible:ring");
    expect(source).toContain('data-testid="segments-save-button"');
    expect(source).toContain('id="segment-save-disabled-reason"');
    expect(source).toContain("請先輸入分群名稱，才能儲存這組篩選條件。");
    expect(source).toContain("重新載入分群失敗，請稍後再試。");
    expect(source).toContain("刪除分群失敗，請稍後再試。");
    expect(source).toContain('id="segment-delete-title" className="text-lg font-semibold text-[var(--text-primary)]"');
    expect(source).toContain("flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-end");
    expect(source).toContain('data-testid="segments-delete-dialog"');
    expect(source).toContain('data-testid="segments-confirm-delete"');
  });
});
