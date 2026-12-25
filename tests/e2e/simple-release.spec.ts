import { expect, test, type Page } from "./fixtures";
import dotenv from "dotenv";
import { getAuthenticatedRouteSmokeGuard } from "./authenticated-route-smoke-guard";

dotenv.config({ path: ".env", quiet: true });
dotenv.config({ path: ".env.local", override: true, quiet: true });

const loginRunId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

async function gotoAnalyticsWithDevRetry(page: Page) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    await page.goto("/analytics", { waitUntil: "domcontentloaded" });

    try {
      await expect(page.getByTestId("analytics-state-banner")).toBeVisible({ timeout: attempt === 1 ? 5_000 : 10_000 });
      return;
    } catch (error) {
      if (attempt === 2) throw error;
      await page.waitForTimeout(500);
    }
  }
}

test.describe("simple release smoke", () => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const guard = getAuthenticatedRouteSmokeGuard();

  test.skip(!adminEmail || !adminPassword, "ADMIN_EMAIL and ADMIN_PASSWORD are required for authenticated smoke tests.");
  test.skip(guard.shouldSkip, guard.reason);
  test.skip(process.env.INBOXPILOT_RELEASE_CHANNEL !== "simple", "Simple release smoke requires INBOXPILOT_RELEASE_CHANNEL=simple.");

  test.beforeEach(async ({ page }, testInfo) => {
    const response = await page.request.post("/api/auth/login", {
      data: { email: adminEmail, password: adminPassword },
      headers: {
        origin: "http://127.0.0.1:3041",
        "x-forwarded-for": `simple-e2e-${loginRunId}-${testInfo.project.name}-${testInfo.workerIndex}-${testInfo.retry}-${testInfo.testId}`,
      },
    });
    expect(response.ok(), `login failed with ${response.status()}: ${await response.text()}`).toBeTruthy();
  });

  test("shows Meta OAuth failure copy and hides Facebook entry points", async ({ page }) => {
    const metaError =
      "Meta 未核發 Instagram 訊息讀取權限，請確認您的 Meta 應用是否已通過 App Review，或使用的是否為測試 Sandbox 帳號。";

    await page.goto(`/channels/connect/social?meta_error=${encodeURIComponent(metaError)}&meta_error_code=missing_permissions`, {
      waitUntil: "domcontentloaded",
    });

    await expect(page.getByText("連接失敗")).toBeVisible();
    await expect(page.locator("body")).toContainText(metaError);
    await expect(page.locator("body")).toContainText("錯誤代碼：missing_permissions");
    await expect(page.locator("body")).toContainText("Instagram OAuth");
    await expect(page.locator("body")).not.toContainText("Facebook / Meta Login");
    await expect(page.locator("body")).not.toContainText("meta-facebook");
    await expect(page.locator("body")).not.toContainText("Mock OAuth Provider");
  });

  test("keeps Channels connect focused on Instagram only", async ({ page }) => {
    await page.goto("/channels/connect", { waitUntil: "domcontentloaded" });

    await expect(page.locator("body")).toContainText("Instagram");
    await expect(page.locator("body")).not.toContainText("Telegram Bot");
    await expect(page.locator("body")).not.toContainText("Mock OAuth Provider");
    await expect(page.locator("body")).not.toContainText("TikTok");
    await expect(page.locator("body")).not.toContainText("WhatsApp");
  });

  test("shows Automations scope clarity and gates simple-release sequences", async ({ page }) => {
    await page.goto("/automations", { waitUntil: "domcontentloaded" });

    await expect(page.getByTestId("automation-scope-notice")).toBeVisible();
    await expect(page.getByTestId("automation-scope-notice")).toContainText("工作區共用");
    await expect(page.locator("body")).toContainText("切換 IG 帳號只會影響看板與對話篩選");
    await page.getByRole("button", { name: "序列流程" }).click();
    await expect(page.getByTestId("automation-sequence-disabled")).toBeDisabled();
    await expect(page.getByTestId("automation-sequence-disabled")).toContainText("完整版開放");
    await expect(page.getByTestId("automation-sequence-disabled")).toHaveAttribute(
      "title",
      "功能即將推出",
    );
    await expect(page.locator("body")).toContainText("目前只是把範圍說清楚，不是假裝序列已經在簡版可直接使用。");
  });

  test("gates billing with dashboard feature notice", async ({ page }) => {
    const response = await page.request.get("/billing", {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(303);
    const location = new URL(response.headers()["location"] || "", "http://127.0.0.1:3041");
    expect(location.pathname).toBe("/dashboard");
    expect(location.searchParams.get("toast")).toBe("feature_gated");
    expect(location.searchParams.get("feature")).toBe("billing");

    await page.goto("/dashboard?toast=feature_gated&feature=billing", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("本功能在目前版本尚未開放")).toBeVisible();
    await expect(page.locator("body")).toContainText("金流");
    await expect(page.locator("body")).toContainText("https://staging.carry-digital-nomad.in.net");
  });

  test("offers no link that the simple release sends back to the dashboard", async ({ page }, testInfo) => {
    const closed = "/admin /affiliate /ai-settings /billing /broadcasts /knowledge-base /segments /sequences /tags /wallet".split(" ");
    for (const path of ["/contacts", "/referrals"]) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      const profileMenu = page.getByRole("button", { name: "我的個人檔案" }).filter({ visible: true });
      await expect(async () => {
        if (testInfo.project.name.includes("mobile") && !(await profileMenu.count())) {
          await page.getByRole("button", { name: "開啟選單" }).click({ timeout: 1_000 });
        }
        if ((await profileMenu.getAttribute("aria-expanded", { timeout: 1_000 })) !== "true") await profileMenu.click();
        await expect(page.locator("#inboxpilot-profile-menu")).toBeVisible({ timeout: 1_000 });
      }).toPass({ timeout: 15_000 });
      const links = await page.locator("a[href]").evaluateAll((items) => items.map((item) => item.getAttribute("href") || ""));
      expect(links.filter((href) => closed.some((prefix) => href === prefix || href.startsWith(`${prefix}/`)))).toEqual([]);
    }
  });

  test("shows Analytics broadcast management as a controlled simple-release feature", async ({ page }) => {
    await gotoAnalyticsWithDevRetry(page);
    await expect(page.locator("body")).toContainText("分析總覽");
    await expect(page.locator("body")).not.toContainText("Analytics");
    await expect(page.getByTestId("analytics-broadcast-gated")).toBeDisabled();
    await expect(page.getByTestId("analytics-broadcast-gated")).toHaveAttribute(
      "title",
      "廣播活動在正式營運版中受控開通；目前 simple release 先保留分析讀取，不開放廣播管理。",
    );
    await expect(page.locator("body")).toContainText("廣播活動受控開通");
  });

  test("shows a disabled sequence subscribe control in Inbox", async ({ page }) => {
    await page.goto("/inbox", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("inbox-client")).toHaveAttribute("data-ready", "true");
    await expect(page.getByTestId("inbox-sequence-subscribe-disabled")).toBeDisabled();
    await expect(page.getByTestId("inbox-sequence-subscribe-disabled")).toHaveAttribute(
      "title",
      "序列功能目前只在完整版本開放。正式營運版先聚焦收件匣、聯絡人、Instagram 設定、分析與自動化核心流程。",
    );
    await expect(page.locator("body")).toContainText("序列只在完整版本開放，這裡先保留清楚說明，不再假裝可直接訂閱。");
  });
});
