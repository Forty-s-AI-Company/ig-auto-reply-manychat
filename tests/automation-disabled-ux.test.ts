import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("automation disabled UX", () => {
  const source = readFileSync("src/components/AutomationBuilderClient.tsx", "utf8");

  it("shows unreleased automation controls to the admin view only, with floating reasons", () => {
    expect(source).toContain('id={`${basic.testId}-reason`}');
    expect(source).toContain('aria-describedby={`${basic.testId}-reason`}');
    expect(source).toContain('action: "即將推出"');
    expect(source).toContain("basicAutomations.filter((basic) => !basic.disabledReason || adminView)");
    expect(source).toContain('id="automation-trash-disabled-reason" role="tooltip" className="ip-soon-tip"');
    expect(source).toContain('id="automation-editor-more-disabled-reason" role="tooltip" className="ip-soon-tip"');
  });

  it("connects the simple-release sequence gate to a visible reason", () => {
    expect(source).toContain('aria-describedby="automation-sequence-disabled-reason"');
    expect(source).toContain('id="automation-sequence-disabled-reason"');
    expect(source).toContain('tab.id !== "sequences" || !isSimpleRelease || adminView');
  });

  it("keeps editor actions and destructive dialogs mobile and keyboard friendly", () => {
    expect(source).toContain("previewPanelRef.current?.scrollIntoView");
    expect(source).toContain("功能即將推出。");
    expect(source).toContain('id="automation-delete-title" className="text-lg font-semibold text-[var(--text-primary)]"');
    expect(source).toContain('id="automation-node-delete-title" className="text-lg font-semibold text-[var(--text-primary)]"');
    expect(source).not.toContain("更多操作屬於受控開通功能");
    expect(source).not.toContain("回收桶屬於受控開通功能");
    expect(source).not.toContain('placeholder="搜尋其他自動化…"');
    expect(source).toContain("ip-btn ip-btn-secondary");
    expect(source).toContain("ip-btn ip-btn-primary");
    expect(source).toContain("ip-btn ip-btn-danger-outline");
    expect(source).toContain('ip-btn ip-btn-danger"');
    expect(source).toContain("mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end");
  });

  it("announces Instagram media fetch failures clearly", () => {
    const picker = readFileSync("src/components/automation/InstagramPostPicker.tsx", "utf8");
    expect(picker).toContain("正在讀取 Instagram 貼文…");
    expect(picker).toContain('role="alert" aria-live="polite"');
    expect(picker).toContain("重新連接 Instagram");
  });
});
