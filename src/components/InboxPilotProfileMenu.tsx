"use client";

import Link from "next/link";
import { BarChart3, Bot, ChevronDown, CircleHelp, CreditCard, KeyRound, Loader2, LogOut, Settings, Shield, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAdminView } from "@/components/AdminViewContext";
import { isFullOnlyAppPath, type ReleaseChannel } from "@/lib/release-mode";

type InboxPilotProfileMenuProps = {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  planName?: string;
  planKey?: string;
  isAdmin?: boolean;
  releaseChannel?: ReleaseChannel;
};

export function InboxPilotProfileMenu({ name, email, avatarUrl, planName = "Trial", planKey = "trial", isAdmin = false, releaseChannel = "full" }: InboxPilotProfileMenuProps) {
  // The simple release sends these pages back to the dashboard, so do not offer them there.
  const canOpen = (href: string) => releaseChannel === "full" || !isFullOnlyAppPath(href);
  const adminView = useAdminView();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState("zh-TW");
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  async function logout() {
    setLogoutError("");
    setLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setLogoutError(typeof data.error === "string" ? data.error : "登出失敗，請稍後再試。");
        setLoggingOut(false);
        return;
      }
      window.location.href = "/login";
    } catch {
      setLogoutError("登出失敗，請確認網路連線後再試一次。");
      setLoggingOut(false);
    }
  }

  const displayName = name || "管理員";
  const displayEmail = email || "尚未設定 Email";
  const planActionLabel = getPlanActionLabel(planKey);
  const menuId = "inboxpilot-profile-menu";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[#b8dadd] hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sidebar-bg-dark)]"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
      >
        <ProfileAvatar avatarUrl={avatarUrl} displayName={displayName} size="sm" />
        <span className="min-w-0 flex-1 truncate text-left">我的個人檔案</span>
        <ChevronDown className={`h-3.5 w-3.5 text-[#81b6ba] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open ? (
        <div id={menuId} className="absolute bottom-full left-0 z-50 mb-2 max-h-[min(620px,calc(100vh-92px))] w-full overflow-y-auto rounded-md border border-[var(--ip-border)] bg-white shadow-xl">
          <div className="flex items-center gap-3 p-4">
            <ProfileAvatar avatarUrl={avatarUrl} displayName={displayName} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-[var(--text-primary)]">{displayName}</p>
              <p className="truncate text-xs text-[var(--text-secondary)]">{displayEmail}</p>
            </div>
          </div>

          <div className="border-t border-[var(--border-soft)] p-4">
            <div className="rounded-md border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-3">
              <p className="text-xs font-medium text-[var(--text-secondary)]">目前方案</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="min-w-0 truncate text-sm font-semibold text-[var(--text-primary)]">{planName}</p>
                {canOpen("/billing") ? (
                  <Link href="/billing" className="ip-btn ip-btn-primary ip-btn-sm shrink-0">
                    {planActionLabel}
                  </Link>
                ) : null}
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--border-soft)] py-2">
            <p className="px-4 py-2 text-xs font-medium text-[var(--text-muted)]">帳號與工作區</p>
            <MenuLink href="/profile" icon={<UserRound className="h-4 w-4" />} label="管理個人檔案" />
            <MenuLink href="/channels" icon={<Settings className="h-4 w-4" />} label="設定" />
            {canOpen("/billing") ? <MenuLink href="/billing" icon={<CreditCard className="h-4 w-4" />} label="方案與用量" /> : null}
            <MenuLink href="/analytics" icon={<BarChart3 className="h-4 w-4" />} label="分析報表" />
          </div>

          <div className="border-t border-[var(--border-soft)] py-2">
            <p className="px-4 py-2 text-xs font-medium text-[var(--text-muted)]">設定與支援</p>
            {canOpen("/ai-settings") ? (
              <>
                <MenuLink href="/ai-settings" icon={<Bot className="h-4 w-4" />} label="AI 設定" />
                <MenuLink href="/ai-settings" icon={<KeyRound className="h-4 w-4" />} label="API 與模型設定" />
              </>
            ) : null}
            {isAdmin && canOpen("/admin/invoices") ? <MenuLink href="/admin/invoices" icon={<CreditCard className="h-4 w-4" />} label="帳單退款處理" /> : null}
            {canOpen("/admin/audit") ? <MenuLink href="/admin/audit" icon={<Shield className="h-4 w-4" />} label="登入與稽核紀錄" /> : null}
            <MenuLink href="/help-center" icon={<CircleHelp className="h-4 w-4" />} label="說明中心" />
          </div>

          <div className="border-t border-[var(--border-soft)] p-4">
            <label className="flex items-center justify-between gap-3 text-sm text-[var(--text-secondary)]">
              語言
              <select
                name="interfaceLanguage"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="h-9 flex-1 rounded-md border border-[var(--ip-border)] bg-white px-3 text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                aria-label="選擇介面語言"
              >
                <option value="zh-TW">繁體中文</option>
                {adminView ? (
                  <option value="en" disabled>
                    English（即將推出）
                  </option>
                ) : null}
              </select>
            </label>
          </div>

          <div className="border-t border-[var(--border-soft)] py-2">
            {logoutError ? (
              <p className="mx-4 mb-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700" role="alert">
                {logoutError}
              </p>
            ) : null}
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-[var(--text-body)] hover:bg-[var(--ip-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-inset disabled:cursor-wait disabled:text-[var(--text-muted)]"
            >
              {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
              {loggingOut ? "登出中…" : "登出"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function getPlanActionLabel(planKey: string) {
  if (["trial", "starter", "creator"].includes(planKey)) return "升級到 Pro";
  if (planKey === "pro") return "升級到 Business";
  return "管理方案";
}

function ProfileAvatar({ avatarUrl, displayName, size }: { avatarUrl?: string | null; displayName: string; size: "sm" | "lg" }) {
  const className =
    size === "sm"
      ? "h-5 w-5 text-[10px]"
      : "h-12 w-12 text-lg";

  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--primary-soft)] font-semibold text-[var(--deep-teal)] ${className}`}>
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        displayName.slice(0, 1).toUpperCase()
      )}
    </div>
  );
}

function MenuLink({ href, icon, label }: { href: string; icon?: React.ReactNode; label: string }) {
  return (
    <Link href={href} className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-[var(--text-body)] hover:bg-[var(--ip-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-inset">
      <span className="shrink-0 text-[var(--text-secondary)]" aria-hidden="true">{icon}</span>
      <span className="min-w-0 flex-1">{label}</span>
    </Link>
  );
}
