import { expect, type Page } from "@playwright/test";

/**
 * Opens the "自動化模板" dialog. Tests navigate with waitUntil "domcontentloaded", so the
 * first click can land before React hydrates and be lost; retry until the dialog shows.
 */
export async function openAutomationTemplateDialog(page: Page) {
  const dialog = page.getByTestId("automation-template-dialog");
  await expect(async () => {
    if (!(await dialog.isVisible())) {
      await page.getByTestId("automation-header-create-cta").click();
    }
    await expect(dialog).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
  return dialog;
}
