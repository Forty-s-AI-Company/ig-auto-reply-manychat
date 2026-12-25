"use client";

import { ChevronDown, Crown, Pin, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useAdminView } from "@/components/AdminViewContext";

type Workspace = {
  id: string;
  name: string;
};

type Channel = {
  id: string;
  name: string;
  displayName?: string;
  subtitle?: string;
  username?: string;
  avatarUrl?: string;
  avatarFallback?: string;
  metadataStatus?: "complete" | "partial";
  metadataHint?: string;
};

type InboxPilotAccountDropdownProps = {
  workspaces: Workspace[];
  selectedWorkspaceId: string;
  channels: Channel[];
  selectedChannelId?: string;
  /** Platform admins get a second, crowned entry per account that also shows unreleased features. */
  isAdmin?: boolean;
};

const PINNED_ACCOUNTS_STORAGE_KEY = "inboxpilot_pinned_instagram_accounts";

export function InboxPilotAccountDropdown({ channels, selectedChannelId, isAdmin = false }: InboxPilotAccountDropdownProps) {
  const adminView = useAdminView();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const channelIds = useMemo(() => new Set(channels.map((channel) => channel.id)), [channels]);
  const sanitizePinnedIds = useCallback((value: unknown) => {
    if (!Array.isArray(value)) return [];
    return value.filter((id): id is string => typeof id === "string" && channelIds.has(id));
  }, [channelIds]);
  const [open, setOpen] = useState(false);
  const [scopeError, setScopeError] = useState("");
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(PINNED_ACCOUNTS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return sanitizePinnedIds(parsed);
    } catch {
      return [];
    }
  });
  const [isPending, startTransition] = useTransition();
  const safePinnedIds = useMemo(() => sanitizePinnedIds(pinnedIds), [pinnedIds, sanitizePinnedIds]);
  const sortedChannels = useMemo(
    () =>
      [...channels].sort((a, b) => {
        const aPinned = safePinnedIds.includes(a.id);
        const bPinned = safePinnedIds.includes(b.id);
        if (aPinned !== bPinned) return aPinned ? -1 : 1;
        return 0;
      }),
    [channels, safePinnedIds],
  );
  const accountOptions = useMemo(
    () =>
      sortedChannels.flatMap((channel) =>
        isAdmin
          ? [
              { channel, admin: true },
              { channel, admin: false },
            ]
          : [{ channel, admin: false }],
      ),
    [isAdmin, sortedChannels],
  );
  const selectedChannel = sortedChannels.find((channel) => channel.id === selectedChannelId);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  useEffect(() => {
    if (safePinnedIds.length !== pinnedIds.length) {
      window.localStorage.setItem(PINNED_ACCOUNTS_STORAGE_KEY, JSON.stringify(safePinnedIds));
    }
  }, [pinnedIds.length, safePinnedIds]);

  async function changeAccount(channelId: string, admin: boolean) {
    setScopeError("");
    try {
      const response = await fetch("/api/account-scope", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ channelId, ...(isAdmin ? { adminView: admin } : {}) }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setScopeError(typeof data.error === "string" ? data.error : "切換 Instagram 帳號失敗，請稍後再試。");
        return;
      }
      window.dispatchEvent(new CustomEvent("inbox-channel-scope-change", { detail: channelId }));
      setOpen(false);
      startTransition(() => router.refresh());
    } catch {
      setScopeError("切換 Instagram 帳號失敗，請確認網路連線後再試一次。");
    }
  }

  function togglePinned(channelId: string) {
    if (!channelIds.has(channelId)) return;
    setPinnedIds((current) => {
      const next = current.includes(channelId)
        ? current.filter((id) => id !== channelId)
        : [channelId, ...current.filter((id) => channelIds.has(id))];
      window.localStorage.setItem(PINNED_ACCOUNTS_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  const currentChannel = selectedChannel || sortedChannels[0];
  const currentName = currentChannel?.displayName || currentChannel?.name || "尚未連接平台帳號";
  const currentSubtitle = currentChannel?.subtitle || (currentChannel?.username ? `@${currentChannel.username}` : "尚未取得帳號資料");
  return (
    <div ref={rootRef} className="relative z-50" data-testid="account-dropdown">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={`flex h-11 w-full items-center gap-2 rounded-md border px-2 text-left transition ${
          open ? "border-white/18 bg-white/12" : "border-transparent bg-white/5 hover:bg-white/10"
        }`}
        aria-expanded={open}
        data-testid="account-dropdown-trigger"
      >
        <InstagramAvatar channel={currentChannel} size="sm" admin={adminView} />
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-white">
            <span className="truncate">{currentName}</span>
            {adminView ? <AccountBadge admin /> : null}
          </p>
          <p className="mt-0.5 truncate text-[11px] leading-4 text-[#c6f3f5]" data-testid="account-dropdown-trigger-subtitle">
            {currentSubtitle}
          </p>
        </div>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[#9bd6d9] transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div className="absolute left-0 top-[calc(100%+6px)] z-[90] w-full min-w-[260px] max-w-[calc(100vw-32px)] overflow-hidden rounded-md border border-[var(--ip-border)] bg-white text-[var(--text-primary)] shadow-[0_18px_42px_rgba(2,23,24,0.22)]">
          {scopeError ? (
            <p className="m-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700" role="alert">
              {scopeError}
            </p>
          ) : null}
          <div className="max-h-[312px] overflow-y-auto p-1.5">
            {sortedChannels.length > 0 ? (
              accountOptions.map(({ channel, admin }) => {
                const pinned = safePinnedIds.includes(channel.id);
                const selected = channel.id === currentChannel?.id && admin === adminView;
                return (
                <button
                  key={`${channel.id}-${admin ? "admin" : "user"}`}
                  type="button"
                  disabled={isPending}
                  onClick={() => changeAccount(channel.id, admin)}
                  aria-current={selected ? "true" : undefined}
                  title={admin ? "系統管理員：可看到尚未推出的功能" : isAdmin ? "以一般用戶的畫面查看" : undefined}
                  data-testid={admin ? "account-channel-option-admin" : "account-channel-option"}
                  data-channel-id={channel.id}
                  className={`flex h-[52px] w-full items-center gap-3 rounded-sm border px-2 text-left text-sm ${
                    selected
                      ? "border-[#b6eef2] bg-[var(--primary-soft)]"
                      : "border-transparent hover:bg-[var(--ip-surface-muted)]"
                  }`}
                >
                  <InstagramAvatar channel={channel} size="md" admin={admin} />
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-[var(--text-body)]">{channel.displayName || channel.name}</span>
                      {channel.metadataHint ? (
                        <span
                          className="inline-flex shrink-0 rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700"
                          title={channel.metadataHint}
                          aria-label={channel.metadataHint}
                        >
                          {channel.metadataHint}
                        </span>
                      ) : null}
                      <AccountBadge admin={admin} />
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                      {channel.subtitle || (channel.username ? `@${channel.username}` : "尚未取得帳號資料")}
                    </p>
                  </div>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={pinned ? "取消釘選帳號" : "釘選帳號"}
                    title={pinned ? "取消釘選帳號" : "釘選帳號"}
                    onClick={(event) => {
                      event.stopPropagation();
                      togglePinned(channel.id);
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      event.stopPropagation();
                      togglePinned(channel.id);
                    }}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-white ${
                      pinned ? "text-[var(--teal-dark)]" : "text-[var(--text-body)]"
                    }`}
                  >
                    <Pin className="h-4 w-4" fill={pinned ? "currentColor" : "none"} />
                  </span>
                </button>
              );
              })
            ) : (
              <div className="flex h-[52px] items-center gap-3 rounded-sm border border-dashed border-[var(--ip-border)] px-2 text-sm text-[var(--text-secondary)]">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ip-surface-hover)] text-[10px] font-black text-[var(--text-secondary)]">IG</div>
                <span>尚未連接平台帳號</span>
              </div>
            )}
          </div>
          <div className="border-t border-[var(--ip-border)] p-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                router.push("/channels/connect");
              }}
              className="ip-btn ip-btn-secondary w-full"
            >
              <Plus className="h-4 w-4" />
              新增平台帳號
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function InstagramAvatar({ channel, size, admin }: { channel?: Channel; size: "sm" | "md"; admin: boolean }) {
  const box = size === "sm" ? "h-8 w-8 text-[10px]" : "h-9 w-9 text-[10px]";
  const badgeClass = size === "sm" ? "left-[5px] -top-[3px]" : "left-[6px] -top-[3px]";

  return (
    <div className={`relative shrink-0 ${box}`}>
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] font-black text-white">
        {channel?.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={channel.avatarUrl} alt={channel.displayName || channel.name || "Instagram"} className="h-full w-full object-cover" />
        ) : (
          channel?.avatarFallback || "IG"
        )}
      </div>
      {channel?.metadataStatus === "partial" ? (
        <span
          className="absolute -right-1 bottom-0 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white bg-amber-400 text-[8px] font-black text-amber-950"
          title="尚未取得完整帳號名稱與頭像"
          aria-label="尚未取得完整帳號名稱與頭像"
        >
          !
        </span>
      ) : null}
      {admin ? (
        <Crown
          className="absolute -top-[9px] left-1/2 z-20 h-4 w-4 -translate-x-1/2 fill-[#facc15] text-[#a16207] drop-shadow-sm"
          role="img"
          aria-label="系統管理員"
          data-testid="account-admin-crown"
        />
      ) : (
        <AccountBadge admin={false} className={`absolute ${badgeClass} z-20`} compact />
      )}
    </div>
  );
}

function AccountBadge({ admin, compact = false, className = "" }: { admin: boolean; compact?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-white bg-[var(--primary)] font-black text-[var(--ip-on-primary)] shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] ${className}`}
      style={{
        minWidth: compact ? 23 : 25,
        height: compact ? 12 : 14,
        paddingInline: compact ? 2 : 4,
        fontSize: compact ? 8 : 9,
        lineHeight: compact ? "10px" : "12px",
        color: "#063a3d",
        backgroundColor: admin ? "#facc15" : "#19d3d8",
        borderColor: "#ffffff",
      }}
    >
      {admin ? "Admin" : "PRO"}
    </span>
  );
}
