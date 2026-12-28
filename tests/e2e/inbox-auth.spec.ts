import { expect, test } from "./fixtures";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { getAuthenticatedRouteSmokeGuard } from "./authenticated-route-smoke-guard";

dotenv.config({ path: ".env", quiet: true });
dotenv.config({ path: ".env.local", override: true, quiet: true });

const loginRunId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

test.describe("inbox authenticated smoke", () => {
  test.setTimeout(75_000);
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || "Admin";
  const guard = getAuthenticatedRouteSmokeGuard();

  test.skip(!adminEmail || !adminPassword, "ADMIN_EMAIL and ADMIN_PASSWORD are required for authenticated smoke tests.");
  test.skip(guard.shouldSkip, guard.reason);

  test.beforeEach(async ({ page }, testInfo) => {
    const response = await page.request.post("/api/auth/login", {
      data: { email: adminEmail, password: adminPassword },
      headers: {
        origin: "http://127.0.0.1:3041",
        "x-forwarded-for": `inbox-e2e-${loginRunId}-${testInfo.project.name}-${testInfo.workerIndex}-${testInfo.retry}-${testInfo.testId}`,
      },
    });
    expect(response.ok(), `login failed with ${response.status()}: ${await response.text()}`).toBeTruthy();
  });

  async function selectSidebarInstagramChannel(page: import("@playwright/test").Page, channelName: string, excludeText?: string) {
    const trigger = page.locator('[data-testid="account-dropdown-trigger"]:visible').first();
    await expect(trigger).toBeVisible();
    await trigger.click();
    const option = page.locator('[data-testid="account-channel-option-admin"]:visible').filter({ hasText: channelName });
    const targetOption = excludeText ? option.filter({ hasNotText: excludeText }).first() : option.first();
    await expect(targetOption).toBeVisible();
    await targetOption.click();
    await expect(page.locator("body")).not.toContainText("正在更新，請稍候…", { timeout: 15_000 });
    await page.waitForLoadState("networkidle").catch(() => {});
  }

  test("loads, scopes by Instagram channel, filters, selects a conversation, and shows clear send feedback", async ({ page }, testInfo) => {
    const isMobileProject = testInfo.project.name.includes("mobile");

    await page.goto("/inbox", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("inbox-client")).toHaveAttribute("data-ready", "true");
    if (isMobileProject) {
      await page.getByRole("button", { name: "開啟選單" }).click();
      await expect(page.getByTestId("admin-mobile-nav-link-inbox")).toBeVisible();
    }
    await selectSidebarInstagramChannel(page, "E2E", "Alt");
    if (isMobileProject) await page.getByRole("button", { name: "關閉選單", exact: true }).click().catch(() => {});
    await expect(page.getByTestId("inbox-conversation-row").filter({ hasText: "E2E 測試聯絡人 A" }).first()).toBeVisible();
    await expect(page.getByTestId("inbox-conversation-row").filter({ hasText: "E2E 第二 IG 帳號聯絡人" })).toHaveCount(0);

    const searchInput = isMobileProject ? page.getByTestId("inbox-mobile-search") : page.getByPlaceholder("搜尋收件匣對話");
    if (isMobileProject) {
      await expect(searchInput).toHaveAttribute("aria-label", "搜尋收件匣對話");
      await expect(searchInput).toHaveAttribute("autocomplete", "off");
      await expect(searchInput).toHaveAttribute("placeholder", "搜尋姓名、帳號或訊息…");
    }
    await searchInput.fill("未讀篩選");
    await expect(page.locator("body")).toContainText("E2E Inbox 未讀篩選對話");
    await expect(page.locator("body")).not.toContainText("E2E Inbox 主要對話");

    if (isMobileProject) {
      await page.getByTestId("inbox-mobile-filter-button").click();
    } else {
      await page.getByRole("button", { name: "篩選", exact: true }).click();
    }
    await expect(page.getByTestId("inbox-filter-panel")).toBeVisible();
    await expect(page.getByTestId("inbox-filter-panel")).toHaveAttribute("role", "dialog");
    await expect(page.getByTestId("inbox-filter-panel")).toHaveAttribute("aria-label", "收件匣篩選");
    await expect(page.getByTestId("inbox-active-filter-summary")).toContainText("搜尋「未讀篩選」");
    await page.getByTestId("inbox-filter-unread").check();
    await expect(page.locator("body")).toContainText("E2E Inbox 未讀篩選對話");

    await searchInput.fill("");
    await page.getByTestId("inbox-filter-unread").uncheck();
    await page.getByTestId("inbox-close-filter-panel").click();
    await expect(page.getByTestId("inbox-filter-panel")).toBeHidden();
    await page.getByTestId("inbox-select-all").check();
    await expect(page.locator("body")).toContainText(/標記已讀 \d+/);

    await page.getByTestId("inbox-conversation-row").filter({ hasText: "E2E 測試聯絡人 A" }).first().click();
    if (isMobileProject) {
      await expect(page.getByTestId("inbox-composer-textarea")).toBeVisible();
      await page.getByTestId("inbox-pane-contact").click();
      await expect(page.locator('section:has-text("聯絡人標籤")')).toBeVisible();
    } else {
      await expect(page.getByText("E2E 測試聯絡人 A").first()).toBeVisible();
    }
    await expect(page.getByTestId("inbox-contact-avatar")).toBeVisible();
    await expect(page.getByTestId("inbox-contact-avatar")).not.toContainText("🤖");
    if (isMobileProject) {
      await page.getByTestId("inbox-pane-detail").click();
      await expect(page.getByTestId("inbox-composer-textarea")).toBeVisible();
    }
    await page.getByTestId("inbox-composer-textarea").fill("");
    await expect(page.getByTestId("inbox-send-message")).toBeDisabled();
    await expect(page.getByTestId("inbox-send-message")).toHaveAttribute("title", "請先輸入要送出的回覆內容。");
    await expect(page.getByTestId("inbox-send-message")).toHaveAttribute("aria-describedby", "inbox-composer-disabled-reason");
    await expect(page.getByTestId("inbox-composer-disabled-reason")).toContainText("請先輸入要送出的回覆內容。");
    if (isMobileProject) {
      await page.getByTestId("inbox-pane-contact").click();
      await expect(page.getByRole("heading", { name: "自動化" })).toBeVisible();
    }
    await expect(page.getByTestId("inbox-automation-pause-disabled")).toBeDisabled();
    await expect(page.locator('section:has-text("自動化")')).toContainText("自動化暫停需要先完成流程級控制與稽核設計");
    await expect(page.getByTestId("inbox-quick-hot-tag")).not.toContainText("🔥");
    await expect(page.getByTestId("inbox-quick-partner-tag")).not.toContainText("🤝");
    await expect(page.getByTestId("inbox-apply-tag-select")).toContainText("套用既有標籤");
    await expect(page.getByRole("button", { name: "建立新標籤" })).toBeVisible();
    await expect(page.getByTestId("inbox-new-field-label")).toHaveAttribute("placeholder", "新增欄位，例如：課程興趣");
    await expect(page.getByTestId("inbox-create-field-button")).toBeDisabled();
    await expect(page.getByTestId("inbox-create-field-button")).toHaveAttribute("title", "請先輸入欄位名稱。");
    await expect(page.getByTestId("inbox-create-field-disabled-reason")).toContainText("請先輸入欄位名稱");
    await page.getByTestId("inbox-apply-tag-select").selectOption({ label: "e2e-vip" });
    await expect(page.getByTestId("inbox-contact-tag-e2e-vip")).toBeVisible();
    if (isMobileProject) {
      await page.getByTestId("inbox-pane-detail").click();
      await expect(page.getByTestId("inbox-composer-textarea")).toBeVisible();
    }
    const assigneeSelect = page.getByTestId("inbox-assignee-select");
    const currentAssignee = await assigneeSelect.inputValue();
    const adminOption = assigneeSelect.locator("option").filter({ hasText: adminName }).first();
    await expect(adminOption).toHaveCount(1);
    if (currentAssignee.trim()) {
      await assigneeSelect.selectOption("");
      await expect(assigneeSelect).toHaveValue("");
      await expect(page.getByTestId("inbox-notice")).toContainText("已清除對話指派");
    }

    await page.getByTestId("inbox-reminder-toggle").click();
    await expect(page.getByTestId("inbox-reminder-menu")).toBeVisible();
    await page.getByTestId("inbox-reminder-option-60").click();
    await expect(page.getByTestId("inbox-reminder-menu")).toBeHidden();
    await expect(page.getByTestId("inbox-notice")).toContainText("已設定 1 小時 提醒");

    await page.getByTestId("inbox-reminder-toggle").click();
    await expect(page.getByTestId("inbox-reminder-custom-disabled")).toContainText("受控開通");
    await expect(page.getByTestId("inbox-reminder-custom-disabled")).toHaveAttribute(
      "aria-describedby",
      "inbox-reminder-custom-disabled-reason",
    );
    await expect(page.getByTestId("inbox-reminder-menu")).toContainText("自訂提醒需完成時區、排程與通知稽核");
    await expect(page.getByTestId("inbox-reminder-custom-disabled")).toHaveAttribute("title", /受控開通/);
    await page.getByTestId("inbox-reminder-custom-disabled").click();
    await expect(page.getByTestId("inbox-reminder-menu")).toBeHidden();
    await expect(page.getByTestId("inbox-notice")).toContainText("自訂日期與時間提醒屬於受控開通功能");

    await page.getByTestId("inbox-reminder-toggle").click();
    await page.getByTestId("inbox-reminder-clear").click();
    await expect(page.getByTestId("inbox-reminder-menu")).toBeHidden();
    await expect(page.getByTestId("inbox-notice")).toContainText("已清除提醒");

    if (isMobileProject) {
      await page.getByTestId("inbox-back-to-list").click();
    }

    if (isMobileProject) {
      await page.getByTestId("inbox-mobile-filter-button").click();
    } else {
      await page.getByRole("button", { name: "篩選", exact: true }).click();
    }
    await page.getByTestId("inbox-filter-tag").selectOption({ label: "e2e-vip" });
    await expect(page.locator("body")).not.toContainText("E2E Inbox 未讀篩選對話");
    const teamFilter = page.getByTestId("inbox-filter-team");
    await teamFilter.selectOption({ label: adminName });
    await expect(teamFilter).not.toHaveValue("all");
    if ((await page.getByTestId("inbox-empty-reset-filters").count()) > 0) {
      await expect(page.locator("body")).toContainText("目前沒有符合條件的對話");
    } else {
      await expect(page.locator("body")).toContainText(/E2E 測試聯絡人 [AB]/);
    }
    await searchInput.fill("完全不存在的 Inbox 搜尋字串");
    await expect(page.locator("body")).toContainText("目前沒有符合條件的對話");
    await expect(page.getByTestId("inbox-empty-filter-summary")).toContainText("搜尋「完全不存在的 Inbox 搜尋字串」");
    await page.getByTestId("inbox-empty-reset-filters").click();
    await expect(page.locator("body")).toContainText("E2E 測試聯絡人 A");
    await page.getByTestId("inbox-filter-tag").selectOption("all");
    await page.getByTestId("inbox-filter-team").selectOption("all");
    await page.getByTestId("inbox-close-filter-panel").click();

    if (isMobileProject) {
      const mainConversationRow = page.getByTestId("inbox-conversation-row").filter({ hasText: "E2E 測試聯絡人 A" }).first();
      await expect(mainConversationRow).toBeVisible();
      await mainConversationRow.click();
      await page.getByTestId("inbox-pane-contact").click();
      await expect(page.getByRole("heading", { name: "自動化" })).toBeVisible();
      await page.getByTestId("inbox-pane-detail").click();
      await expect(page.getByTestId("inbox-composer-textarea")).toBeVisible();
      await page.getByTestId("inbox-back-to-list").click();
      const mainConversationRowAgain = page.getByTestId("inbox-conversation-row").filter({ hasText: "E2E 測試聯絡人 A" }).first();
      await expect(mainConversationRowAgain).toBeVisible();
      await mainConversationRowAgain.click();
    }

    if (!isMobileProject) {
      await page.getByTestId("inbox-contact-actions-button").click();
      await expect(page.getByTestId("inbox-contact-actions-menu")).toBeVisible();
      await expect(page.getByTestId("inbox-contact-actions-menu")).toContainText("開啟聯絡人詳情");
      await expect(page.getByTestId("inbox-contact-export-disabled")).toBeDisabled();
      await expect(page.getByTestId("inbox-contact-export-disabled")).toHaveAttribute("aria-describedby", "inbox-contact-export-disabled-reason");
      await expect(page.getByTestId("inbox-contact-actions-menu")).toContainText("匯出目前先停用");
      await expect(page.getByTestId("inbox-contact-block-disabled")).toBeDisabled();
      await expect(page.getByTestId("inbox-contact-block-disabled")).toHaveAttribute("aria-describedby", "inbox-contact-block-disabled-reason");
      await expect(page.getByTestId("inbox-contact-actions-menu")).toContainText("封鎖 / 解除訂閱目前先停用");
    }

    await page.getByRole("button", { name: "AI 回覆建議" }).click();
    await expect(page.getByTestId("inbox-composer-textarea")).toHaveValue(/謝謝您的訊息/);
    await expect(page.getByTestId("inbox-notice")).toContainText(/已依最新訊息產生.+回覆草稿/);
    await expect(page.getByTestId("inbox-notice")).not.toContainText("尚未開放");

    await page.getByTestId("inbox-composer-textarea").fill("");
    await page.getByRole("button", { name: "表情符號" }).click();
    await expect(page.getByTestId("inbox-composer-textarea")).toHaveValue("😊");
    await expect(page.getByTestId("inbox-notice")).toContainText("已加入表情符號");
    await expect(page.getByTestId("inbox-notice")).not.toContainText("尚未開放");

    await page.getByRole("button", { name: /圖片上傳/ }).click();
    await expect(page.getByTestId("inbox-notice")).toContainText("圖片上傳 目前已暫時停用");
    await expect(page.getByTestId("inbox-notice")).toContainText("媒體儲存、掃毒與 Instagram 附件送出流程");
    await expect(page.getByTestId("inbox-notice")).not.toContainText("尚未開放");

    await page.getByRole("button", { name: /語音訊息/ }).click();
    await expect(page.getByTestId("inbox-notice")).toContainText("語音訊息 目前已暫時停用");
    await expect(page.getByTestId("inbox-notice")).toContainText("音訊上傳、格式轉換與 Instagram 附件送出流程");
    await expect(page.getByTestId("inbox-notice")).not.toContainText("尚未開放");

    await expect(page.getByTestId("inbox-video-call-button")).toBeDisabled();
    await expect(page.getByTestId("inbox-video-call-button")).toHaveAttribute("aria-describedby", "inbox-header-disabled-hint");
    await expect(page.getByTestId("inbox-more-actions-button")).toBeDisabled();
    await expect(page.getByTestId("inbox-more-actions-button")).toHaveAttribute("aria-describedby", "inbox-header-disabled-hint");
    await expect(page.getByTestId("inbox-header-disabled-hint")).toContainText("視訊通話與更多對話操作目前先停用");
    await expect(page.getByTestId("inbox-header-disabled-hint")).toContainText("文字回覆、內部備註、指派、標籤與提醒");
    await expect(page.getByTestId("inbox-automation-pause-disabled")).toBeDisabled();
    await expect(page.getByTestId("inbox-automation-pause-disabled")).toHaveAttribute("aria-describedby", "inbox-automation-pause-disabled-reason");
    await expect(page.getByTestId("inbox-automation-pause-disabled")).toHaveAttribute("title", /受控開通/);
    await expect(page.getByTestId("inbox-automation-pause-disabled")).not.toHaveAttribute("title", /尚未開放/);

    await page.getByRole("button", { name: "備註", exact: true }).click();
    await page.getByTestId("inbox-composer-textarea").fill("");
    await expect(page.getByTestId("inbox-send-message")).toBeDisabled();
    await expect(page.getByTestId("inbox-send-message")).toHaveAttribute("title", "請先輸入內部備註內容。");
    await expect(page.getByTestId("inbox-composer-disabled-reason")).toContainText("請先輸入內部備註內容。");
    await page.getByTestId("inbox-composer-textarea").fill(`E2E internal note ${Date.now()}`);
    await page.getByTestId("inbox-send-message").click();
    await expect(page.getByTestId("inbox-notice")).toContainText("內部備註已儲存");

    await page.getByRole("button", { name: "回覆", exact: true }).click();
    await page.getByTestId("inbox-composer-textarea").fill(`E2E outbound reply ${Date.now()}`);
    await page.getByTestId("inbox-send-message").click();
    await expect(page.getByTestId("inbox-notice")).toContainText(/訊息已送出到 Instagram|Instagram 回覆未送出/);
  });

  test("shows new messages without moving a reply that is being written, and loads older conversations", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes("mobile"), "The conversation list and composer are only side by side on desktop.");
    const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL } } });
    const channel = await db.channel.findFirstOrThrow({ where: { name: "Instagram E2E" } });
    const prefix = `live-${loginRunId}`;
    const addConversation = async (name: string, lastMessageAt: Date) => {
      const contact = await db.contact.create({
        data: { channelId: channel.id, externalId: `${prefix}-${name}`, displayName: name, metadataJson: {} },
      });
      await db.conversation.create({
        data: {
          contactId: contact.id,
          channelId: channel.id,
          status: "open",
          lastMessageAt,
          messages: {
            create: { contactId: contact.id, channelId: channel.id, direction: "inbound", messageType: "text", text: `${name} 的訊息`, payloadJson: {}, createdAt: lastMessageAt },
          },
        },
      });
    };

    try {
      for (let day = 1; day <= 30; day += 1) await addConversation(`舊對話 ${day}`, new Date(Date.now() - day * 86_400_000));

      await page.goto("/inbox", { waitUntil: "domcontentloaded" });
      const row = (name: string) => page.getByTestId("inbox-conversation-row").filter({ hasText: name });
      await row("E2E 測試聯絡人 A").first().click();
      await page.getByTestId("inbox-composer-textarea").fill("寫到一半的回覆");

      await addConversation("剛傳訊息的人", new Date());
      await expect(row("剛傳訊息的人")).toBeVisible({ timeout: 25_000 });
      await expect(page.getByTestId("inbox-conversation-row").first()).toContainText("剛傳訊息的人");
      await expect(page.getByTestId("inbox-composer-textarea")).toHaveValue("寫到一半的回覆");
      await expect(row("E2E 測試聯絡人 A").first()).toHaveClass(/bg-\[var\(--ip-surface-hover\)\]/);

      await expect(row("舊對話 30")).toHaveCount(0);
      await page.getByTestId("inbox-load-older").click();
      await expect(row("舊對話 30")).toBeVisible();
      await expect(page.getByTestId("inbox-load-older")).toHaveCount(0);
      await expect(page.getByTestId("inbox-composer-textarea")).toHaveValue("寫到一半的回覆");

      // A reply started while a filter hides the selected conversation belongs to the one on screen.
      await page.getByTestId("inbox-composer-textarea").fill("");
      const search = page.getByPlaceholder("搜尋收件匣對話");
      await search.fill("舊對話 29");
      await expect(page.getByTestId("inbox-conversation-row")).toHaveCount(1);
      await page.getByTestId("inbox-composer-textarea").pressSequentially("給 29 的回覆");
      await search.fill("");
      await expect(row("E2E 測試聯絡人 A").first()).toBeVisible();
      await expect(row("舊對話 29")).toHaveClass(/bg-\[var\(--ip-surface-hover\)\]/);
      await expect(page.getByTestId("inbox-composer-textarea")).toHaveValue("給 29 的回覆");
    } finally {
      await db.contact.deleteMany({ where: { externalId: { startsWith: prefix } } });
      await db.$disconnect();
    }
  });

  test("opens a long conversation at the newest message and follows new ones unless the reader scrolled up", async ({ page }) => {
    const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL } } });
    const channel = await db.channel.findFirstOrThrow({ where: { name: "Instagram E2E" } });
    const externalId = `scroll-${loginRunId}`;
    const contact = await db.contact.create({
      data: { channelId: channel.id, externalId, displayName: "長對話聯絡人", metadataJson: {} },
    });
    const start = Date.now() - 3_600_000;
    const base = { contactId: contact.id, channelId: channel.id, direction: "inbound" as const, messageType: "text" as const };
    const conversation = await db.conversation.create({
      data: {
        contactId: contact.id,
        channelId: channel.id,
        status: "open",
        lastMessageAt: new Date(),
        messages: {
          create: Array.from({ length: 35 }, (_, index) => ({
            ...base,
            text: index === 33 ? "[圖片]" : `長對話第 ${index + 1} 則`,
            payloadJson: index === 33 ? { message: { attachments: [{ type: "image", payload: { url: "https://example.com/a.jpg" } }] } } : {},
            createdAt: new Date(start + index * 60_000),
          })),
        },
      },
    });
    const addMessage = async (text: string) => {
      await db.message.create({ data: { ...base, conversationId: conversation.id, text, payloadJson: {} } });
      await db.conversation.update({ where: { id: conversation.id }, data: { lastMessageAt: new Date() } });
    };

    try {
      // The picture arrives late and is tall, so it pushes the newest message down after the first scroll.
      await page.route("**/api/messages/*/image", async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1_500));
        await route.fulfill({
          contentType: "image/svg+xml",
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="280"><rect width="200" height="280" fill="teal"/></svg>',
        });
      });
      await page.goto("/inbox", { waitUntil: "domcontentloaded" });
      await page.getByTestId("inbox-conversation-row").filter({ hasText: "長對話聯絡人" }).click();
      const box = page.getByTestId("inbox-messages");
      const distanceFromEnd = () => box.evaluate((element) => element.scrollHeight - element.scrollTop - element.clientHeight);

      await expect(box.getByText("長對話第 35 則", { exact: true })).toBeInViewport();
      // On a phone the list tools once squeezed the messages to a sliver and pushed the reply box off screen.
      expect(await box.evaluate((element) => element.clientHeight)).toBeGreaterThan(200);
      await expect(page.getByTestId("inbox-composer-textarea")).toBeInViewport({ ratio: 1 });
      const viewport = page.viewportSize();
      if (viewport && viewport.width >= 1280) {
        // Below 1280px the filters move above the list and once left almost no room for messages.
        await page.setViewportSize({ width: 1066, height: 648 });
        await expect.poll(() => box.evaluate((element) => element.clientHeight)).toBeGreaterThan(190);
        await page.setViewportSize(viewport);
      }
      await expect
        .poll(() => box.getByAltText("對方傳送的圖片").evaluate((image) => image.getBoundingClientRect().height))
        .toBeGreaterThan(150);
      await expect.poll(distanceFromEnd).toBeLessThan(5);

      await addMessage("最新的一則");
      await expect(box.getByText("最新的一則", { exact: true })).toBeInViewport({ timeout: 25_000 });

      await box.hover();
      await page.mouse.wheel(0, -900);
      await expect.poll(distanceFromEnd).toBeGreaterThan(300);
      await addMessage("往上看時收到的");
      await expect(box.getByText("往上看時收到的", { exact: true })).toBeAttached({ timeout: 25_000 });
      expect(await distanceFromEnd()).toBeGreaterThan(300);
    } finally {
      await db.contact.deleteMany({ where: { externalId } });
      await db.$disconnect();
    }
  });
});
