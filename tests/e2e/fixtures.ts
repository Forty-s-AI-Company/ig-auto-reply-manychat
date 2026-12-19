import { test as base, type Page } from "@playwright/test";

export { expect } from "@playwright/test";
export type { Page, TestInfo } from "@playwright/test";

const HYDRATION_TIMEOUT_MS = 15_000;

/**
 * Specs navigate with waitUntil "domcontentloaded", which fires before React hydrates.
 * A click in that window hits server-rendered markup with no handlers and is lost,
 * which made several specs flaky on slower CI runners. Every page.goto that returns
 * an HTML page now also waits for <html data-hydrated="true"> (set by HydrationMarker).
 */
export async function waitForHydration(page: Page) {
  await page
    .waitForFunction(() => document.documentElement.dataset.hydrated === "true", undefined, {
      timeout: HYDRATION_TIMEOUT_MS,
    })
    .catch(() => {
      // Pages that never hydrate (static errors, non-app responses) are left to the
      // spec's own assertions instead of failing here.
    });
}

export const test = base.extend({
  page: async ({ page }, providePage) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      if ((response?.headers()["content-type"] || "").includes("text/html")) {
        await waitForHydration(page);
      }
      return response;
    };
    await providePage(page);
  },
});
