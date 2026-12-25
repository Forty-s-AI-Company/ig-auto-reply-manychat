import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findAdminSection, getVisibleSectionItems, isPrimaryNavActive } from "@/lib/admin-nav";

const PUBLIC_COMPONENTS = ["PricingPageClient.tsx", "InboxPilotLogo.tsx"];
function listFiles(dir: string, recursive = false) {
  return readdirSync(dir, { recursive, encoding: "utf8" })
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => `${dir}/${name.replaceAll("\\", "/")}`);
}

const adminPages = listFiles("src/app", true).filter((file) => file.endsWith("/page.tsx")).filter((file) => readFileSync(file, "utf8").includes("<AdminShell"));
const adminFiles = [
  ...adminPages,
  ...listFiles("src/components").filter((file) => !PUBLIC_COMPONENTS.some((name) => file.endsWith(name))),
  ...listFiles("src/components/oauth"),
];

/** Colours of the two old palettes. New admin UI must use the tokens in globals.css. */
const LEGACY_COLOURS = /#(?:006fe6|0057b8|0077e6|0057d9|00b8d9|d7dbe0|f8fafc|667085|344054|111827|98a2b3|eef6ff)\b/i;

describe("admin UI consistency", () => {
  it("finds the admin pages it is meant to guard", () => {
    expect(adminPages.length).toBeGreaterThanOrEqual(26);
  });

  it.each(adminFiles)("%s uses shared tokens instead of the old blue and grey palette", (file) => {
    expect(readFileSync(file, "utf8")).not.toMatch(LEGACY_COLOURS);
  });

  it("gives shared buttons a visible keyboard focus and a disabled state", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toMatch(/\.ip-btn:focus-visible \{\s+outline: 2px solid/);
    expect(css).toContain(".ip-btn:disabled");
  });
});

describe("admin section navigation", () => {
  it("highlights the parent sidebar item on child pages", () => {
    expect(isPrimaryNavActive("/segments", "/contacts")).toBe(true);
    expect(isPrimaryNavActive("/wallet", "/referrals")).toBe(true);
    expect(isPrimaryNavActive("/billing", "/channels")).toBe(true);
    expect(isPrimaryNavActive("/contacts/abc", "/contacts")).toBe(true);
    expect(isPrimaryNavActive("/contacts", "/channels")).toBe(false);
  });

  it("picks the most specific tab", () => {
    expect(findAdminSection("/admin/payouts/batches")?.item.href).toBe("/admin/payouts/batches");
    expect(findAdminSection("/admin/payouts")?.item.href).toBe("/admin/payouts");
    expect(findAdminSection("/dashboard")).toBeNull();
  });

  it("hides platform-admin and full-release pages from people who cannot open them", () => {
    const admin = findAdminSection("/admin/audit")!.section;
    expect(getVisibleSectionItems(admin, { isAdmin: false, releaseChannel: "full" }).map((item) => item.href)).toEqual(["/admin/audit"]);
    const settings = findAdminSection("/channels")!.section;
    expect(getVisibleSectionItems(settings, { isAdmin: true, releaseChannel: "simple" }).map((item) => item.href)).toEqual([
      "/channels",
      "/profile",
    ]);
  });
});
