import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContactsEmptyState } from "@/lib/contacts-empty-state";

describe("contacts empty state", () => {
  it("keeps filtered empty state focused on clearing current filters", () => {
    const state = getContactsEmptyState({
      activeFilterLabels: ["搜尋「no-result」", "狀態：未知狀態"],
    });

    expect(state.heading).toContain("沒有符合這些篩選條件");
    expect(state.description).toContain("2 個條件");
    expect(state.description).toContain("搜尋「no-result」");
    expect(state.actions).toEqual([
      {
        label: "清除篩選並重新查看",
        testId: "contacts-empty-clear-filters",
      },
    ]);
  });

  it("hides the unreleased CSV import from ordinary users", () => {
    const state = getContactsEmptyState({ activeFilterLabels: [] });
    expect(state.actions.map((action) => action.testId)).toEqual(["contacts-empty-connect-instagram", "contacts-empty-open-inbox"]);
  });

  it("gives new workspaces clear next steps, and the admin view the unreleased CSV import", () => {
    const state = getContactsEmptyState({ activeFilterLabels: [], showUnreleased: true });

    expect(state.heading).toBe("目前還沒有聯絡人。");
    expect(state.description).toContain("連接 Instagram 帳號");
    expect(state.actions).toEqual([
      {
        label: "連接 Instagram 帳號",
        href: "/channels/connect",
        testId: "contacts-empty-connect-instagram",
      },
      {
        label: "前往收件匣",
        href: "/inbox",
        testId: "contacts-empty-open-inbox",
      },
      {
        label: "匯入 CSV",
        disabledReason: "CSV 匯入功能即將推出，需完成欄位對應、去重、資料遮罩與匯入稽核後再開放。",
        testId: "contacts-empty-import-disabled",
      },
    ]);
  });

  it("does not ask to connect Instagram again once it is connected", () => {
    const state = getContactsEmptyState({ activeFilterLabels: [], hasConnectedInstagram: true });

    expect(state.description).toContain("Instagram 已連接");
    expect(state.actions.map((action) => action.testId)).toEqual(["contacts-empty-open-inbox"]);
  });

  it("explains when the current IG account is empty even though the workspace already has contacts", () => {
    const state = getContactsEmptyState({
      activeFilterLabels: [],
      isChannelScoped: true,
      workspaceContactCount: 8,
    });

    expect(state.heading).toBe("目前選定的 Instagram 帳號還沒有聯絡人。");
    expect(state.description).toContain("左側切到的 IG 帳號");
    expect(state.actions).toEqual([
      {
        label: "前往收件匣確認",
        href: "/inbox",
        testId: "contacts-empty-open-inbox",
      },
      {
        label: "檢查 IG 連線",
        href: "/channels/connect",
        testId: "contacts-empty-check-channels",
      },
    ]);
  });

  it("keeps batch tag actions from looking silently disabled", () => {
    const source = readFileSync("src/components/ContactsListClient.tsx", "utf8");

    expect(source).toContain("contacts-batch-disabled-reason");
    expect(source).toContain("請先建立標籤，才能批次加入或移除標籤。");
    expect(source).toContain("請先選擇要套用的標籤。");
    expect(source).toContain("aria-describedby={batchActionDisabledReason ? \"contacts-batch-disabled-reason\" : undefined}");
    expect(source).toContain('aria-describedby={`${action.testId}-reason`}');
    expect(source).toContain('id={`${action.testId}-reason`}');
  });

  it("prevents creating empty segments without a clear reason", () => {
    const source = readFileSync("src/components/ContactsListClient.tsx", "utf8");

    expect(source).toContain("contacts-create-segment-disabled-reason");
    expect(source).toContain("目前還沒有聯絡人，請先連接 Instagram 或匯入資料後再建立分眾。");
    expect(source).toContain("目前篩選條件沒有任何聯絡人，請先清除或調整條件後再建立分眾。");
    expect(source).toContain('aria-describedby={createSegmentDisabledReason ? "contacts-create-segment-disabled-reason" : undefined}');
    expect(source).toContain("disabled={Boolean(createSegmentDisabledReason)}");
  });

  it("keeps contacts filtering and batch actions keyboard-visible", () => {
    const source = readFileSync("src/components/ContactsListClient.tsx", "utf8");

    expect(source).toContain('aria-label="關閉篩選"');
    expect(source).toContain("data-testid=\"contacts-filter-status\"");
    expect(source).toContain("data-testid=\"contacts-filter-tag\"");
    expect(source).toContain("focus-visible:ring-[var(--primary)]");
    expect(source).toContain("data-testid=\"contacts-batch-add-tag\"");
    expect(source).toContain("data-testid=\"contacts-batch-remove-tag\"");
    expect(source).toContain("取消選取");
    expect(source).toContain("rounded-sm font-semibold text-[var(--text-primary)]");
    expect(source).toContain('aria-label="選取全部聯絡人"');
    expect(source).toContain('aria-label={`選取 ${contact.displayName}`}');
    expect(source).toContain("h-4 w-4 rounded border-[var(--ip-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2");
    expect(source).toContain('data-testid="contacts-table-scroll-area"');
    expect(source).toContain("overflow-x-auto overflow-y-auto");
  });

  it("lets an empty workspace load a safe demo contact instead of hitting a dead end", () => {
    const source = readFileSync("src/components/ContactsListClient.tsx", "utf8");
    const routeSource = readFileSync("src/app/api/contacts/demo/route.ts", "utf8");

    expect(source).toContain('data-testid="contacts-empty-load-demo"');
    expect(source).toContain("載入示範聯絡人");
    expect(source).not.toContain("CSV 匯入不是壞掉");
    expect(source).toContain('fetch("/api/contacts/demo", { method: "POST" })');
    expect(routeSource).toContain("assertSameOriginRequest(request)");
    expect(routeSource).toContain("requireApiUser");
    expect(routeSource).toContain("getCurrentWorkspaceId");
    expect(routeSource).toContain('displayName: "示範聯絡人"');
    expect(routeSource).toContain('metadataJson: { demo: true, source: "contacts_empty_state" }');
  });

  it("keeps the create-segment dialog mobile and keyboard friendly", () => {
    const source = readFileSync("src/components/ContactsListClient.tsx", "utf8");

    expect(source).toContain('aria-label="關閉建立分眾"');
    expect(source).toContain('<X className="h-4 w-4" aria-hidden="true" />');
    expect(source).toContain("mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end");
    expect(source).toContain('data-testid="contacts-confirm-create-segment"');
    expect(source).toContain("focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2");
  });

  it("keeps the contact tag creation dialog accessible and keyboard-visible", () => {
    const source = readFileSync("src/components/ContactTagCreateButton.tsx", "utf8");

    expect(source).toContain('role="dialog"');
    expect(source).toContain('aria-modal="true"');
    expect(source).toContain('aria-label="選擇標籤顏色"');
    expect(source).toContain('role="alert"');
    expect(source).toContain("focus-visible:ring-[var(--primary)]");
    expect(source).toContain("使用顏色");
  });
});
