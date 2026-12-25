"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { findAdminSection, getVisibleSectionItems } from "@/lib/admin-nav";
import type { ReleaseChannel } from "@/lib/release-mode";

/** Tab row shared by pages of the same section. Renders nothing when there is nowhere to switch to. */
export function AdminSectionTabs({ isAdmin, releaseChannel }: { isAdmin: boolean; releaseChannel: ReleaseChannel }) {
  const pathname = usePathname();
  const current = findAdminSection(pathname);
  const navRef = useRef<HTMLElement>(null);

  // On narrow screens the row scrolls sideways; start with the current tab in view.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && active) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  if (!current) return null;
  const items = getVisibleSectionItems(current.section, { isAdmin, releaseChannel });
  if (items.length < 2) return null;

  return (
    <nav
      ref={navRef}
      aria-label={`${current.section.label}子頁面`}
      className="relative mb-5 flex gap-1 overflow-x-auto border-b border-[var(--ip-border)]"
      data-testid="admin-section-tabs"
    >
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.href === current.item.href ? "page" : undefined} className="ip-tab">
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
