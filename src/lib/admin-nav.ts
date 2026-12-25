import { isFullOnlyAppPath, type ReleaseChannel } from "@/lib/release-mode";

export type AdminSectionItem = { label: string; href: string; platformAdminOnly?: boolean };
export type AdminSection = { label: string; parentHref: string | null; items: AdminSectionItem[] };

/** Pages that belong together. Each group shares one tab row and one highlighted sidebar item. */
export const ADMIN_SECTIONS: AdminSection[] = [
  {
    label: "聯絡人",
    parentHref: "/contacts",
    items: [
      { label: "全部聯絡人", href: "/contacts" },
      { label: "分眾名單", href: "/segments" },
      { label: "標籤管理", href: "/tags" },
    ],
  },
  {
    label: "推薦活動",
    parentHref: "/referrals",
    items: [
      { label: "推薦活動", href: "/referrals" },
      { label: "折抵金錢包", href: "/wallet" },
      { label: "受控聯盟", href: "/affiliate" },
    ],
  },
  {
    label: "設定",
    parentHref: "/channels",
    items: [
      { label: "社群平台", href: "/channels" },
      { label: "AI 設定", href: "/ai-settings" },
      { label: "知識庫", href: "/knowledge-base" },
      { label: "方案與用量", href: "/billing" },
      { label: "個人檔案", href: "/profile" },
    ],
  },
  {
    label: "管理後台",
    parentHref: null,
    items: [
      { label: "帳單退款", href: "/admin/invoices", platformAdminOnly: true },
      { label: "分潤審核", href: "/admin/payouts", platformAdminOnly: true },
      { label: "對帳批次", href: "/admin/payouts/batches", platformAdminOnly: true },
      { label: "聯盟審核", href: "/admin/affiliates", platformAdminOnly: true },
      { label: "稽核紀錄", href: "/admin/audit" },
    ],
  },
];

function matches(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The section and the most specific item for a path, or null for standalone pages. */
export function findAdminSection(pathname: string) {
  let best: { section: AdminSection; item: AdminSectionItem } | null = null;
  for (const section of ADMIN_SECTIONS) {
    for (const item of section.items) {
      if (matches(pathname, item.href) && (!best || item.href.length > best.item.href.length)) best = { section, item };
    }
  }
  return best;
}

export function isPrimaryNavActive(pathname: string, href: string) {
  return matches(pathname, href) || findAdminSection(pathname)?.section.parentHref === href;
}

export function getVisibleSectionItems(section: AdminSection, options: { isAdmin: boolean; releaseChannel: ReleaseChannel }) {
  return section.items.filter(
    (item) =>
      (options.isAdmin || !item.platformAdminOnly) && (options.releaseChannel === "full" || !isFullOnlyAppPath(item.href)),
  );
}
