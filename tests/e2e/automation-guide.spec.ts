import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { expect, test, type Page, type TestInfo } from "./fixtures";
import { getAuthenticatedRouteSmokeGuard } from "./authenticated-route-smoke-guard";
import { openAutomationTemplateDialog } from "./automation-helpers";

dotenv.config({ path: ".env", quiet: true });
dotenv.config({ path: ".env.local", override: true, quiet: true });

const runId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const shot = (page: Page, name: string) =>
  process.env.E2E_SCREENSHOT_DIR ? page.screenshot({ path: `${process.env.E2E_SCREENSHOT_DIR}/${name}.png` }) : undefined;

async function login(page: Page, testInfo: TestInfo) {
  const response = await page.request.post("/api/auth/login", {
    data: { email: process.env.ADMIN_EMAIL!.trim(), password: process.env.ADMIN_PASSWORD },
    headers: { origin: "http://127.0.0.1:3041", "x-forwarded-for": `automation-guide-${runId}-${testInfo.testId}-${testInfo.retry}` },
  });
  expect(response.ok()).toBeTruthy();
}

async function mockPosts(page: Page) {
  const colours = ["0b7a82", "f59e0b", "ef4444", "22c55e", "6366f1", "ec4899", "14b8c4"];
  const picture = (index: number) =>
    `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#${colours[index % 7]}"/><text x="200" y="230" font-size="90" fill="#fff" text-anchor="middle">${index}</text></svg>`)}`;
  const post = (index: number) => ({
    id: `post-${index}`,
    caption: `第 ${index} 篇貼文\n完整內文 ${index}：留言「連結」就把教學傳給你。`,
    mediaType: index % 3 === 0 ? "CAROUSEL_ALBUM" : "IMAGE",
    mediaUrl: picture(index),
    permalink: "https://www.instagram.com/",
    timestamp: "2026-12-20T04:00:00+0000",
    children: index % 3 === 0 ? [1, 2].map((child) => ({ id: `${index}-${child}`, mediaType: "IMAGE", mediaUrl: picture(index + child) })) : [],
  });
  await page.route("**/api/instagram/media*", (route) => {
    const more = new URL(route.request().url()).searchParams.get("after");
    const start = more ? 13 : 1;
    return route.fulfill({ json: { items: Array.from({ length: more ? 3 : 12 }, (_, index) => post(start + index)), nextCursor: more ? "" : "next-page" } });
  });
}

test.describe("beginner automation guide", () => {
  test.setTimeout(90_000);
  const guard = getAuthenticatedRouteSmokeGuard();
  test.skip(!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD, "Admin credentials are required.");
  test.skip(guard.shouldSkip, guard.reason);

  test("walks through every step, picks a post from the grid and saves", async ({ page }, testInfo) => {
    const mobile = testInfo.project.name.includes("mobile");
    if (!mobile) await page.setViewportSize({ width: 1440, height: 900 });
    await login(page, testInfo);
    await mockPosts(page);
    await page.addInitScript(() => window.localStorage.setItem("inboxpilot_automation_editor_mode", "guided"));
    await page.goto("/automations", { waitUntil: "domcontentloaded" });
    const dialog = await openAutomationTemplateDialog(page);
    await dialog.locator("article").filter({ hasText: "留言自動私訊連結" }).getByRole("button", { name: "使用模板" }).click();

    const next = page.getByTestId("guide-next");
    await expect(page.getByTestId("guide-step-source").getByRole("button").first()).toBeDisabled();
    await expect(page.getByTestId("guide-keywords")).toHaveCount(0);
    await page.getByTestId("guide-name").fill("");
    await expect(next).toBeDisabled();
    const name = `E2E guide ${runId} ${testInfo.project.name}`;
    await page.getByTestId("guide-name").fill(name);
    await shot(page, `${testInfo.project.name}-1-name`);
    await next.click();

    await expect(page.locator('[data-testid^="guide-source-"][aria-checked="true"]')).toHaveCount(0);
    await expect(next).toBeDisabled();
    await page.getByTestId("guide-source-all").click();

    const picker = page.getByTestId("instagram-post-picker");
    await expect(picker).toBeVisible();
    const viewport = page.viewportSize()!;
    const box = (await picker.boundingBox())!;
    expect(Math.abs(box.width - viewport.width * 0.9)).toBeLessThan(4);
    expect(Math.abs(box.height - viewport.height * 0.9)).toBeLessThan(4);
    const tiles = page.getByTestId("instagram-post-tile");
    await expect(tiles).toHaveCount(12);
    const [first, third, fourth] = await Promise.all([0, 2, 3].map((index) => tiles.nth(index).boundingBox()));
    expect(third!.y).toBe(first!.y);
    expect(fourth!.y).toBeGreaterThan(first!.y);
    await shot(page, `${testInfo.project.name}-2-grid`);
    await page.getByRole("button", { name: "載入更多貼文" }).click();
    await expect(tiles).toHaveCount(15);

    await expect(page.getByTestId("instagram-post-confirm")).toBeDisabled();
    await tiles.nth(2).getByRole("button").click();
    await expect(page.getByTestId("instagram-post-detail")).toContainText("完整內文 3");
    await shot(page, `${testInfo.project.name}-3-detail`);
    await page.keyboard.press("Escape");
    await expect(tiles.first()).toBeVisible();
    await tiles.nth(1).getByRole("radio").check();
    await tiles.nth(4).getByRole("radio").check();
    await expect(picker.getByRole("radio", { checked: true })).toHaveCount(1);
    await page.getByTestId("instagram-post-confirm").click();
    await expect(picker).toHaveCount(0);

    await expect(page.getByTestId("guide-posts-specific")).toHaveAttribute("aria-checked", "true");
    await expect(page.getByTestId("selected-post")).toContainText("第 5 篇貼文");
    await shot(page, `${testInfo.project.name}-4-posts`);
    await next.click();
    await expect(page.getByTestId("guide-keywords")).toHaveValue(/連結/);
    await next.click();
    await expect(page.getByTestId("guide-delay")).toHaveValue("3");
    await page.getByTestId("public-reply-add").click();
    await page.getByTestId("public-reply-3").fill("第四種說法");
    await expect(page.getByTestId("follow-gate-followPublicReply")).toHaveCount(0);
    await page.getByTestId("follow-gate-enabled").check();
    await expect(page.getByTestId("follow-gate-followPublicReply")).toHaveValue("麻煩追蹤才能回覆你喔");
    await expect(page.getByTestId("follow-gate-followButton")).toHaveValue("我要領取");
    await page.getByTestId("follow-gate-followReminder").fill("追蹤後再回我一次");
    await shot(page, `${testInfo.project.name}-5-reply`);
    await next.click();
    await expect(page.getByTestId("guide-save")).toBeDisabled();
    await expect(page.getByTestId("guide-problem")).toContainText("{{link}}");
    await page.getByTestId("guide-message").fill("你要的連結：https://example.test/guide");
    await page.getByText("儲存後立即啟用").click();
    await shot(page, `${testInfo.project.name}-6-message`);
    const saved = page.waitForResponse((response) => response.url().endsWith("/api/automations") && response.request().method() === "POST");
    await page.getByTestId("guide-save").click();
    const automation = await (await saved).json();
    try {
      expect(automation).toMatchObject({ name, enabled: false });
      expect(automation.triggerConfigJson).toMatchObject({ postSelectionMode: "specific", selectedPostId: "post-5", delaySeconds: 3 });
      expect(automation.triggerConfigJson.publicReplyTexts).toHaveLength(4);
      expect(automation.triggerConfigJson).toMatchObject({ requireFollow: true, followPublicReply: "麻煩追蹤才能回覆你喔", followReminder: "追蹤後再回我一次" });
      await expect(page.getByTestId("automation-mode-advanced")).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByTestId("public-reply-3")).toHaveValue("第四種說法");
    } finally {
      await page.request.delete(`/api/automations/${automation.id}`, { headers: { origin: "http://127.0.0.1:3041" } });
    }
  });

  test("edits in full screen and folds the preview away", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes("mobile"), "The canvas and preview are desktop only.");
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page, testInfo);
    await page.goto("/automations", { waitUntil: "domcontentloaded" });
    await openAutomationTemplateDialog(page);
    await page.getByTestId("automation-template-blank-start").click();
    const canvas = page.getByTestId("automation-flow-canvas");
    const width = async () => (await canvas.boundingBox())!.width;
    await expect(canvas).toBeVisible();
    const normal = await width();
    await shot(page, "7-editor");

    await page.getByTestId("automation-fullscreen-toggle").click();
    const box = (await page.getByTestId("automation-editor").boundingBox())!;
    expect(box).toMatchObject({ x: 0, y: 0, width: 1440, height: 900 });
    for (const point of [[140, 200], [700, 20]]) {
      const covered = await page.evaluate(([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('[data-testid="automation-editor"]')), point);
      expect(covered).toBe(true);
    }
    expect(await width()).toBeGreaterThan(normal + 200);
    const withPreview = await width();
    await page.getByTestId("automation-preview-collapse").click();
    await expect(page.getByTestId("automation-preview-panel")).toBeHidden();
    expect(await width()).toBeGreaterThan(withPreview + 300);
    await page.waitForTimeout(500);
    await shot(page, "8-fullscreen");
    await page.getByTestId("automation-preview-expand").click();
    await expect(page.getByTestId("automation-preview-panel")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("automation-editor")).toHaveAttribute("data-fullscreen", "false");
  });

  test("offers the admin a crowned account, and hides unreleased features in the ordinary one", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes("mobile"), "The account switcher is checked in the desktop sidebar.");
    await page.setViewportSize({ width: 1440, height: 900 });
    const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL } } });
    await login(page, testInfo);
    const member = await db.workspaceUser.findFirstOrThrow({
      where: { user: { email: process.env.ADMIN_EMAIL!.trim() } },
      orderBy: { createdAt: "asc" },
    });
    const channel = await db.channel.create({
      data: { workspaceId: member.workspaceId, type: "instagram", name: `Instagram @crown_${runId}`, enabled: true, configJson: { instagramUsername: `crown_${runId}` } },
    });
    try {
      await page.waitForTimeout(5_500); // the shell caches the channel list for five seconds
      await page.goto("/automations", { waitUntil: "networkidle" });
      const trigger = page.getByTestId("account-dropdown-trigger").filter({ visible: true });
      await expect(trigger.getByTestId("account-admin-crown")).toBeVisible();
      await expect(page.getByTestId("automation-trash-disabled")).toBeVisible();
      await expect(page.locator("#automation-trash-disabled-reason")).toBeHidden();
      await page.getByTestId("automation-trash-disabled").hover({ force: true });
      await expect(page.locator("#automation-trash-disabled-reason")).toBeVisible();
      await shot(page, "9-tooltip");

      await trigger.click();
      const admin = page.locator(`[data-testid="account-channel-option-admin"][data-channel-id="${channel.id}"]`);
      const user = page.locator(`[data-testid="account-channel-option"][data-channel-id="${channel.id}"]`);
      await expect(admin).toContainText("Admin");
      await expect(user).toContainText("PRO");
      await shot(page, "10-accounts");
      await user.click();
      await expect(page.getByTestId("automation-trash-disabled")).toHaveCount(0);
      await expect(trigger.getByTestId("account-admin-crown")).toHaveCount(0);
      await page.getByTestId("automation-tab-basic").click();
      await expect(page.getByText("即將推出")).toHaveCount(0);
      await shot(page, "11-user-view");

      await trigger.click();
      await admin.click();
      await expect(page.getByTestId("automation-basic-disabled-main-menu")).toBeVisible();
    } finally {
      await db.channel.delete({ where: { id: channel.id } });
      await db.$disconnect();
    }
  });
});
