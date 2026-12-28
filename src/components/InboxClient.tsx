"use client";

import {
  Bell,
  Bot,
  CalendarClock,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  Clock,
  Filter,
  Flame,
  Handshake,
  Heart,
  ImageIcon,
  Inbox,
  MessageCircle,
  Mic,
  MoreVertical,
  Search,
  Send,
  Smile,
  User,
  Users,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useAdminView } from "@/components/AdminViewContext";
import { ContactTagCreateButton } from "@/components/ContactTagCreateButton";
import { mergeConversations, oldestActivity } from "@/lib/inbox-merge";
import { readInstagramAttachment, readInstagramCard } from "@/lib/instagram/attachments";
import { DISPLAY_TIME_ZONE, formatDateTimeLabel } from "@/lib/time-zone";

type Tag = { id: string; name: string; color: string };
type TeamMember = { id: string; name: string; email: string };
type ContactFieldDefinition = { id: string; key: string; label: string; type: string };
type ContactFieldValue = { id: string; value: string; definition: ContactFieldDefinition };
type Conversation = {
  id: string;
  status: string;
  assignedToId?: string | null;
  reminderAt?: string | null;
  isFavorite?: boolean;
  assignedTo?: TeamMember | null;
  contact: {
    id: string;
    displayName: string;
    externalId: string;
    username?: string | null;
    email?: string | null;
    phone?: string | null;
    consentStatus?: string;
    lastInboundAt?: string | null;
    metadataJson?: unknown;
    tags: { tag: Tag }[];
    fieldValues?: ContactFieldValue[];
  };
  channel: { id: string; type: string; name: string };
  unreadCount?: number;
  lastMessageAt?: string | null;
  lastReadAt?: string | null;
  messages: {
    id: string;
    direction: string;
    messageType?: string;
    text: string | null;
    createdAt: string;
    payloadJson?: unknown;
  }[];
};

type InboxCategory = "all" | "unassigned" | "assigned" | "reminders" | "favorites" | "hot" | "partners";
type StatusFilter = "open" | "all";
type InboxNotice = { tone: "success" | "danger" | "info"; message: string };
type MobilePane = "list" | "detail" | "contact";
type ReminderPreset = { label: string; minutes: number };

const NOT_SET = "未設定";
const HOT_TAG = "熱門名單";
const PARTNER_TAG = "合作夥伴";
const NOTICE_STYLES: Record<InboxNotice["tone"], string> = {
  success: "border-green-200 bg-green-50 text-green-800",
  danger: "border-red-200 bg-red-50 text-red-800",
  info: "border-[#b6eef2] bg-[var(--primary-soft)] text-[var(--deep-teal)]",
};
const REMINDER_PRESETS: ReminderPreset[] = [
  { label: "20 分鐘", minutes: 20 },
  { label: "1 小時", minutes: 60 },
  { label: "6 小時", minutes: 360 },
  { label: "12 小時", minutes: 720 },
];

const INBOX_CATEGORY_LABELS: Record<InboxCategory, string> = {
  all: "全部對話",
  unassigned: "未指派",
  assigned: "指派給我",
  reminders: "提醒",
  favorites: "收藏",
  hot: "熱門名單",
  partners: "合作夥伴",
};

const PAGE_SIZE = 25;
const POLL_INTERVAL_MS = 15_000;

async function fetchConversations(params: Record<string, string>): Promise<Conversation[] | null> {
  const response = await fetch(`/api/conversations?${new URLSearchParams({ limit: String(PAGE_SIZE), ...params })}`, {
    cache: "no-store",
  }).catch(() => null);
  if (!response?.ok) return null;
  const rows = (await response.json()) as Conversation[];
  return rows.map((conversation) => ({ ...conversation, messages: [...conversation.messages].reverse() }));
}

function latestMessage(conversation: Conversation) {
  const latest = conversation.messages[conversation.messages.length - 1];
  return readInstagramCard(latest?.payloadJson)?.text || latest?.text || "尚無訊息";
}

function latestInboundText(conversation: Conversation) {
  return [...conversation.messages].reverse().find((message) => message.direction === "inbound" && message.text?.trim())?.text?.trim() || "";
}

function buildReplySuggestion(conversation: Conversation) {
  const inboundText = latestInboundText(conversation);
  const name = conversation.contact.displayName || conversation.contact.username || "您好";
  const firstName = name.trim().split(/\s+/)[0] || name;

  if (!inboundText) {
    return {
      text: "",
      reason: "目前這個對話沒有可參考的客戶訊息，請先手動輸入回覆內容。",
    };
  }

  if (/價格|價錢|費用|方案|多少|price|pricing/i.test(inboundText)) {
    return {
      text: `${firstName} 您好，謝謝詢問！目前可以先參考我們的方案頁面；如果您方便，也可以告訴我預計使用的人數與 Instagram 帳號數，我再幫您建議適合的方案。`,
      reason: "已依最新訊息產生價格詢問回覆草稿，送出前請再確認內容。",
    };
  }

  if (/怎麼|如何|教學|設定|連接|登入|login|connect|setup/i.test(inboundText)) {
    return {
      text: `${firstName} 您好，我可以協助您設定。請先確認目前使用的 Instagram 是商業或創作者帳號，並已連到對應的 Meta 商業資產；如果畫面有錯誤訊息，也可以截圖給我，我會依照狀況協助排查。`,
      reason: "已依最新訊息產生設定協助回覆草稿，送出前請再確認內容。",
    };
  }

  if (/謝謝|感謝|thank/i.test(inboundText)) {
    return {
      text: `${firstName} 不客氣！如果後續還有任何問題，直接回覆這邊就可以，我們會再協助您。`,
      reason: "已依最新訊息產生致謝回覆草稿，送出前請再確認內容。",
    };
  }

  return {
    text: `${firstName} 您好，謝謝您的訊息！我先幫您確認內容，稍後會再回覆更完整的資訊。`,
    reason: "已依最新訊息產生一般回覆草稿，送出前請再確認內容。",
  };
}

function latestAt(conversation: Conversation) {
  const value = conversation.messages[conversation.messages.length - 1]?.createdAt;
  if (!value) return "";
  return new Intl.DateTimeFormat("zh-TW", { timeZone: DISPLAY_TIME_ZONE, hour: "2-digit", minute: "2-digit" }).format(new Date(value)).replace(/\s/g, " ");
}

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || "U";
}

function hasInboundUnread(conversation: Conversation) {
  return Number(conversation.unreadCount || 0) > 0;
}

function hasTag(conversation: Conversation, tagName: string) {
  return conversation.contact.tags.some(({ tag }) => tag.name === tagName);
}

export function InboxClient({
  initialConversations,
  tags,
  teamMembers,
  contactFields,
  currentUserId,
  allowSequenceSubscription,
  hasConnectedInstagram,
}: {
  initialConversations: Conversation[];
  tags: Tag[];
  teamMembers: TeamMember[];
  contactFields: ContactFieldDefinition[];
  currentUserId: string;
  allowSequenceSubscription: boolean;
  hasConnectedInstagram: boolean;
}) {
  const adminView = useAdminView();
  const [conversations, setConversations] = useState(initialConversations);
  const [fieldDefinitions, setFieldDefinitions] = useState(contactFields);
  const [selectedId, setSelectedId] = useState(initialConversations[0]?.id || "");
  const [query, setQuery] = useState("");
  const [text, setText] = useState("");
  const [activeTab, setActiveTab] = useState<"reply" | "note">("reply");
  const [reminderOpen, setReminderOpen] = useState(false);
  const [category, setCategory] = useState<InboxCategory>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("open");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [sortNewest, setSortNewest] = useState(true);
  const [channelFilter, setChannelFilter] = useState<"all" | "instagram">("all");
  const [selectedTagId, setSelectedTagId] = useState<string>("all");
  const [selectedTeamMemberId, setSelectedTeamMemberId] = useState<string>("all");
  const [showFilterHint, setShowFilterHint] = useState(false);
  const [selectedConversationIds, setSelectedConversationIds] = useState<Set<string>>(() => new Set());
  const [notice, setNotice] = useState<InboxNotice | null>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>("list");
  const [hasMore, setHasMore] = useState(initialConversations.length >= PAGE_SIZE);
  const loadedCount = useRef(initialConversations.length);
  const [loadingMore, setLoadingMore] = useState(false);
  /** The conversation on screen when the selected one is hidden by a filter. */
  const [fallbackId, setFallbackId] = useState("");
  /** Goes up with every local change, so a slower background response cannot overwrite it. */
  const changeCount = useRef(0);
  const shownConversationId = useRef("");

  const hotTag = tags.find((tag) => tag.name === HOT_TAG);
  const partnerTag = tags.find((tag) => tag.name === PARTNER_TAG);

  function selectCategory(nextCategory: InboxCategory) {
    setCategory(nextCategory);
    setSelectedTagId("all");
    setSelectedTeamMemberId("all");
  }

  function selectTag(tagId: string) {
    setCategory("all");
    setSelectedTagId(tagId);
    setSelectedTeamMemberId("all");
  }

  function selectTeamMember(memberId: string) {
    setSelectedTagId("all");
    setSelectedTeamMemberId(memberId);
    setCategory(memberId === currentUserId ? "assigned" : "all");
  }

  useEffect(() => {
    function handleSearch(event: Event) {
      setQuery(String((event as CustomEvent).detail || ""));
    }
    window.addEventListener("inbox-search", handleSearch);
    return () => window.removeEventListener("inbox-search", handleSearch);
  }, []);

  useEffect(() => {
    async function handleChannelScopeChange(event: Event) {
      const channelId = String((event as CustomEvent).detail || "");
      if (!channelId) return;
      const response = await fetch(`/api/conversations?channelId=${encodeURIComponent(channelId)}&limit=25`, {
        cache: "no-store",
      });
      if (!response.ok) {
        showNotice("danger", await readError(response, "切換 IG 帳號後重新載入收件匣失敗。"));
        return;
      }
      const nextConversations = ((await response.json()) as Conversation[]).map((conversation) => ({
        ...conversation,
        messages: [...conversation.messages].reverse(),
      }));
      changeCount.current += 1;
      setConversations(nextConversations);
      setHasMore(nextConversations.length >= PAGE_SIZE);
      setSelectedId(nextConversations[0]?.id || "");
      setSelectedConversationIds(new Set());
      setQuery("");
      setCategory("all");
      setSelectedTagId("all");
      setSelectedTeamMemberId("all");
      setMobilePane("list");
      showNotice("info", "已切換 Instagram 帳號範圍。");
    }

    window.addEventListener("inbox-channel-scope-change", handleChannelScopeChange);
    return () => window.removeEventListener("inbox-channel-scope-change", handleChannelScopeChange);
  }, []);

  const counts = useMemo(() => {
    return {
      all: conversations.length,
      unassigned: conversations.filter((conversation) => !conversation.assignedToId).length,
      assigned: conversations.filter((conversation) => conversation.assignedToId === currentUserId).length,
      reminders: conversations.filter((conversation) => Boolean(conversation.reminderAt)).length,
      favorites: conversations.filter((conversation) => conversation.isFavorite).length,
      hot: conversations.filter((conversation) => hasTag(conversation, HOT_TAG)).length,
      partners: conversations.filter((conversation) => hasTag(conversation, PARTNER_TAG)).length,
      tags: tags.reduce((accumulator, tag) => {
        accumulator[tag.id] = conversations.filter((conversation) =>
          conversation.contact.tags.some((item) => item.tag.id === tag.id),
        ).length;
        return accumulator;
      }, {} as Record<string, number>),
      unread: conversations.filter(hasInboundUnread).length,
    };
  }, [conversations, currentUserId, tags]);

  const filteredConversations = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return conversations
      .filter((conversation) => {
        if (category === "unassigned" && conversation.assignedToId) return false;
        if (category === "assigned" && conversation.assignedToId !== currentUserId) return false;
        if (category === "reminders" && !conversation.reminderAt) return false;
        if (category === "favorites" && !conversation.isFavorite) return false;
        if (category === "hot" && !hasTag(conversation, HOT_TAG)) return false;
        if (category === "partners" && !hasTag(conversation, PARTNER_TAG)) return false;
        if (statusFilter === "open" && conversation.status !== "open") return false;
        if (unreadOnly && !hasInboundUnread(conversation)) return false;
        if (channelFilter === "instagram" && conversation.channel.type.toLowerCase() !== "instagram") return false;
        if (selectedTagId !== "all" && !conversation.contact.tags.some((item) => item.tag.id === selectedTagId)) return false;
        if (selectedTeamMemberId !== "all" && conversation.assignedToId !== selectedTeamMemberId) return false;
        if (!keyword) return true;
        return (
          conversation.contact.displayName.toLowerCase().includes(keyword) ||
          (conversation.contact.username || "").toLowerCase().includes(keyword) ||
          conversation.contact.externalId.toLowerCase().includes(keyword) ||
          latestMessage(conversation).toLowerCase().includes(keyword)
        );
      })
      .sort((a, b) => {
        const aTime = new Date(a.messages.at(-1)?.createdAt || 0).getTime();
        const bTime = new Date(b.messages.at(-1)?.createdAt || 0).getTime();
        return sortNewest ? bTime - aTime : aTime - bTime;
      });
  }, [category, channelFilter, conversations, currentUserId, query, selectedTagId, selectedTeamMemberId, sortNewest, statusFilter, unreadOnly]);

  const selected = useMemo(
    () =>
      filteredConversations.find((conversation) => conversation.id === selectedId) ||
      // Never switch to someone else while a reply is being written.
      (text.trim() ? conversations.find((conversation) => conversation.id === selectedId) : undefined) ||
      filteredConversations.find((conversation) => conversation.id === fallbackId) ||
      filteredConversations[0] ||
      conversations[0],
    [filteredConversations, conversations, fallbackId, selectedId, text],
  );
  const shownId = selected?.id || "";

  /** Writing a reply selects the conversation on screen, so it stays the one that gets the reply. */
  function updateDraft(next: string) {
    if (shownId) setSelectedId(shownId);
    setText(next);
  }

  const applyInBackground = useCallback(async (load: () => Promise<Conversation[] | null>) => {
    const startedAt = changeCount.current;
    const incoming = await load();
    if (!incoming || changeCount.current !== startedAt) return null;
    // New messages reorder the list; keep showing the same conversation.
    setFallbackId(shownConversationId.current);
    setConversations((current) => mergeConversations(current, incoming));
    return incoming;
  }, []);

  useEffect(() => {
    shownConversationId.current = shownId;
    if (!shownId) return;
    // The list only includes the latest messages; load the rest of the open conversation.
    void applyInBackground(async () => {
      const response = await fetch(`/api/conversations/${shownId}`, { cache: "no-store" }).catch(() => null);
      return response?.ok ? [(await response.json()) as Conversation] : null;
    });
  }, [applyInBackground, shownId]);

  useEffect(() => {
    loadedCount.current = conversations.length;
  }, [conversations.length]);

  useEffect(() => {
    function poll() {
      if (document.visibilityState !== "visible") return;
      const hadFullPage = loadedCount.current >= PAGE_SIZE;
      void applyInBackground(() => fetchConversations({})).then((latest) => {
        // The first list can be a few seconds old and short; a full page means older ones may exist.
        if (!hadFullPage && latest && latest.length >= PAGE_SIZE) setHasMore(true);
      });
    }
    const timer = window.setInterval(poll, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [applyInBackground]);

  async function loadOlder() {
    const before = oldestActivity(conversations);
    if (!before) return setHasMore(false);
    setLoadingMore(true);
    const older = await applyInBackground(() => fetchConversations({ before }));
    setLoadingMore(false);
    if (older) setHasMore(older.length >= PAGE_SIZE);
    else showNotice("danger", "載入更早的對話失敗，請再試一次。");
  }
  const selectedVisibleIds = useMemo(
    () => filteredConversations.map((conversation) => conversation.id),
    [filteredConversations],
  );
  const visibleSelectedConversationIds = useMemo(
    () => new Set([...selectedConversationIds].filter((id) => selectedVisibleIds.includes(id))),
    [selectedConversationIds, selectedVisibleIds],
  );
  const selectedCount = visibleSelectedConversationIds.size;
  const allVisibleSelected =
    selectedVisibleIds.length > 0 && selectedVisibleIds.every((id) => visibleSelectedConversationIds.has(id));
  const activeFilterDescriptions = useMemo(() => {
    const descriptions: string[] = [];
    const keyword = query.trim();
    if (keyword) descriptions.push(`搜尋「${keyword}」`);
    if (category !== "all") descriptions.push(INBOX_CATEGORY_LABELS[category]);
    if (statusFilter === "open") descriptions.push("只看開啟對話");
    if (unreadOnly) descriptions.push("只看未讀");
    if (!sortNewest) descriptions.push("最舊優先");
    if (channelFilter === "instagram") descriptions.push("只看 Instagram");
    if (selectedTagId !== "all") {
      descriptions.push(`標籤：${tags.find((tag) => tag.id === selectedTagId)?.name || "已選標籤"}`);
    }
    if (selectedTeamMemberId !== "all") {
      const member = teamMembers.find((item) => item.id === selectedTeamMemberId);
      descriptions.push(`指派：${member?.name || member?.email || "已選成員"}`);
    }
    return descriptions;
  }, [category, channelFilter, query, selectedTagId, selectedTeamMemberId, sortNewest, statusFilter, tags, teamMembers, unreadOnly]);
  const composerDisabledReason =
    activeTab === "note" ? "請先輸入內部備註內容。" : "請先輸入要送出的回覆內容。";

  function showNotice(tone: InboxNotice["tone"], message: string) {
    setNotice({ tone, message });
  }

  function resetFilters(noticeMessage = "已重設 Inbox 篩選條件。") {
    selectCategory("all");
    setStatusFilter("open");
    setUnreadOnly(false);
    setSortNewest(true);
    setChannelFilter("all");
    setSelectedTagId("all");
    setSelectedTeamMemberId("all");
    setQuery("");
    showNotice("info", noticeMessage);
  }

  function applyReplySuggestion() {
    if (!selected) return;
    const suggestion = buildReplySuggestion(selected);
    if (!suggestion.text) {
      showNotice("info", suggestion.reason);
      return;
    }
    setActiveTab("reply");
    updateDraft(suggestion.text);
    showNotice("info", suggestion.reason);
  }

  function appendEmoji() {
    updateDraft(`${text}${text.endsWith(" ") || text.length === 0 ? "" : " "}😊`);
    showNotice("success", "已加入表情符號。");
  }

  function explainUnavailableComposerFeature(feature: "圖片上傳" | "語音訊息") {
    const detail =
      feature === "圖片上傳"
        ? "圖片回覆需要先完成媒體儲存、掃毒與 Instagram 附件送出流程。"
        : "語音回覆需要先完成音訊上傳、格式轉換與 Instagram 附件送出流程。";
    showNotice("info", `${feature} 目前已暫時停用，不是按鈕故障。${detail}請先使用文字回覆或內部備註處理。`);
  }

  async function readError(response: Response, fallback: string) {
    const data = await response.json().catch(() => ({}));
    return typeof data.error === "string" && data.error.trim() ? data.error : fallback;
  }

  function toggleConversationSelection(conversationId: string) {
    setSelectedConversationIds((current) => {
      const next = new Set(current);
      if (next.has(conversationId)) {
        next.delete(conversationId);
      } else {
        next.add(conversationId);
      }
      return next;
    });
  }

  function toggleSelectAllVisible() {
    setSelectedConversationIds((current) => {
      if (allVisibleSelected) return new Set();
      return new Set([...current, ...selectedVisibleIds]);
    });
  }

  function replaceConversation(updated: Conversation) {
    changeCount.current += 1;
    setConversations((current) =>
      current.map((conversation) => (conversation.id === updated.id ? updated : conversation)),
    );
  }

  async function refresh(id = selected?.id) {
    if (!id) return;
    const response = await fetch(`/api/conversations/${id}`);
    if (!response.ok) {
      showNotice("danger", await readError(response, "重新載入對話失敗，請稍後再試。"));
      return;
    }
    replaceConversation(await response.json());
  }

  async function updateConversation(
    payload: Partial<Pick<Conversation, "status" | "assignedToId" | "reminderAt" | "isFavorite" | "lastReadAt">>,
    successMessage = "對話狀態已更新。",
  ) {
    if (!selected) return;
    const response = await fetch(`/api/conversations/${selected.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      showNotice("danger", await readError(response, "對話更新失敗。"));
      return;
    }
    replaceConversation(await response.json());
    showNotice("success", successMessage);
  }

  async function sendMessage() {
    if (!selected || !text.trim()) return;
    const endpoint =
      activeTab === "note"
        ? `/api/conversations/${selected.id}/notes`
        : `/api/conversations/${selected.id}/messages`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!response.ok) {
      const message = await readError(response, "訊息傳送失敗，請確認 Instagram 連線狀態或重新連接 IG 帳號。");
      showNotice("danger", activeTab === "note" ? `內部備註儲存失敗：${message}` : `Instagram 回覆未送出：${message}`);
      return;
    }
    setText("");
    await refresh(selected.id);
    showNotice("success", activeTab === "note" ? "內部備註已儲存。" : "訊息已送出到 Instagram。");
  }

  async function markRead() {
    if (!selected) return;
    await updateConversation({ lastReadAt: new Date().toISOString() }, "已標記這則對話為已讀。");
  }

  async function markSelectedRead() {
    const ids = [...visibleSelectedConversationIds];
    if (!ids.length) return;
    const now = new Date().toISOString();
    for (const id of ids) {
      const response = await fetch(`/api/conversations/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lastReadAt: now }),
      });
      if (!response.ok) {
        showNotice("danger", await readError(response, "批次標記已讀失敗。"));
        return;
      }
      replaceConversation(await response.json());
    }
    setSelectedConversationIds(new Set());
    showNotice("success", `已將 ${ids.length} 則對話標記為已讀。`);
  }

  async function addTag(tagId: string) {
    if (!selected || !tagId) return;
    const response = await fetch(`/api/contacts/${selected.contact.id}/tags`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tagId }),
    });
    if (!response.ok) {
      showNotice("danger", await readError(response, "新增標籤失敗。"));
      return;
    }
    await refresh(selected.id);
    showNotice("success", "標籤已加入聯絡人。");
  }

  async function removeTag(tagId: string) {
    if (!selected) return;
    const response = await fetch(`/api/contacts/${selected.contact.id}/tags?tagId=${tagId}`, { method: "DELETE" });
    if (!response.ok) {
      showNotice("danger", await readError(response, "移除標籤失敗。"));
      return;
    }
    await refresh(selected.id);
    showNotice("success", "標籤已從聯絡人移除。");
  }

  async function toggleSystemTag(tag: Tag | undefined) {
    if (!selected || !tag) return;
    if (selected.contact.tags.some((item) => item.tag.id === tag.id)) {
      await removeTag(tag.id);
    } else {
      await addTag(tag.id);
    }
  }

  function addReminder(minutes: number) {
    // 由使用者點擊提醒選單時才計算時間，並立即寫回後端保存。
    const reminderAt = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    const preset = REMINDER_PRESETS.find((item) => item.minutes === minutes);
    updateConversation({ reminderAt }, preset ? `已設定 ${preset.label} 提醒。` : "已設定提醒。");
    setReminderOpen(false);
    setCategory("reminders");
  }

  function clearReminder() {
    setReminderOpen(false);
    updateConversation({ reminderAt: null }, "已清除提醒。");
  }

  function explainUnavailableCustomReminder() {
    setReminderOpen(false);
    showNotice(
      "info",
      "自訂日期與時間提醒屬於受控開通功能，會在排程規則、時區與通知稽核整理完成後開放。現在請先使用 20 分鐘、1 小時、6 小時或 12 小時提醒。",
    );
  }

  // Below lg only one pane shows at a time. Search, filters and bulk tools belong to the list: next to
  // an open conversation they leave a phone no room for the messages and the reply box.
  const readingOnSmallScreen = mobilePane !== "list";

  return (
    <div
      className="ip-card ip-workspace flex h-[calc(100dvh-104px)] flex-col overflow-hidden text-[var(--text-primary)]"
      data-testid="inbox-client"
      data-ready="true"
    >
      <div className={`shrink-0 items-center gap-2 border-b border-[var(--ip-border)] bg-white p-3 sm:hidden ${readingOnSmallScreen ? "hidden" : "flex"}`}>
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">搜尋收件匣對話</span>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 w-full rounded-md border border-[var(--ip-border)] bg-white pl-9 pr-3 text-sm outline-none focus:border-[var(--primary)]"
            placeholder="搜尋姓名、帳號或訊息…"
            aria-label="搜尋收件匣對話"
            autoComplete="off"
            data-testid="inbox-mobile-search"
          />
        </label>
        <button
          type="button"
          onClick={() => setShowFilterHint((current) => !current)}
          className={`h-10 shrink-0 rounded-md border px-3 text-sm ${
            showFilterHint ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--teal-dark)]" : "border-[var(--ip-border)] text-[var(--text-body)]"
          }`}
          data-testid="inbox-mobile-filter-button"
        >
          篩選
        </button>
      </div>
      <div className={`border-b border-[var(--ip-border)] bg-[var(--ip-surface-muted)] px-3 py-3 xl:hidden ${readingOnSmallScreen ? "hidden lg:flex" : ""} lg:flex lg:gap-4 lg:overflow-x-auto lg:py-2`}>
        <div className="flex gap-2 overflow-x-auto pb-1 lg:shrink-0 lg:pb-0">
          <MobileChip active={category === "all" && selectedTagId === "all" && selectedTeamMemberId === "all"} onClick={() => selectCategory("all")}>
            全部
          </MobileChip>
          <MobileChip active={category === "unassigned"} onClick={() => selectCategory("unassigned")}>
            未指派
          </MobileChip>
          <MobileChip active={category === "assigned"} onClick={() => selectCategory("assigned")}>
            指派給我
          </MobileChip>
          <MobileChip active={category === "reminders"} onClick={() => selectCategory("reminders")}>
            提醒
          </MobileChip>
          <MobileChip active={category === "favorites"} onClick={() => selectCategory("favorites")}>
            收藏
          </MobileChip>
          <MobileChip active={category === "hot"} onClick={() => selectCategory("hot")}>
            熱門
          </MobileChip>
          <MobileChip active={category === "partners"} onClick={() => selectCategory("partners")}>
            夥伴
          </MobileChip>
        </div>
        {tags.length > 0 ? (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1 lg:mt-0 lg:shrink-0 lg:pb-0">
            <MobileChip active={selectedTagId === "all"} onClick={() => selectTag("all")}>
              全部標籤
            </MobileChip>
            {tags.map((tag) => (
              <MobileChip key={tag.id} active={selectedTagId === tag.id} onClick={() => selectTag(tag.id)}>
                {tag.name}
              </MobileChip>
            ))}
          </div>
        ) : null}
        {teamMembers.length > 0 ? (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1 lg:mt-0 lg:shrink-0 lg:pb-0">
            <MobileChip active={selectedTeamMemberId === "all"} onClick={() => selectTeamMember("all")}>
              所有人
            </MobileChip>
            {teamMembers.map((member) => (
              <MobileChip key={member.id} active={selectedTeamMemberId === member.id} onClick={() => selectTeamMember(member.id)}>
                {member.name || member.email}
              </MobileChip>
            ))}
          </div>
        ) : null}
      </div>

      <div className="border-b border-[var(--ip-border)] bg-white px-3 py-2 lg:hidden">
        <div className="grid grid-cols-3 gap-2">
          <MobilePaneButton active={mobilePane === "list"} onClick={() => setMobilePane("list")} testId="inbox-pane-list">
            對話清單
          </MobilePaneButton>
          <MobilePaneButton
            active={mobilePane === "detail"}
            onClick={() => setMobilePane("detail")}
            disabled={!selected}
            disabledReason={!selected ? "請先從對話清單選一則對話，才能查看訊息內容。" : undefined}
            testId="inbox-pane-detail"
          >
            訊息內容
          </MobilePaneButton>
          <MobilePaneButton
            active={mobilePane === "contact"}
            onClick={() => setMobilePane("contact")}
            disabled={!selected}
            disabledReason={!selected ? "請先從對話清單選一則對話，才能查看聯絡人摘要。" : undefined}
            testId="inbox-pane-contact"
          >
            聯絡人
          </MobilePaneButton>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 xl:grid-cols-[184px_minmax(0,1fr)] 2xl:grid-cols-[224px_minmax(0,1fr)]">
        <aside className="hidden overflow-y-auto border-r border-[var(--ip-border)] bg-[var(--ip-surface-muted)] xl:block">
          <div className="space-y-1 p-3 text-sm">
            <InboxNavItem active={category === "all"} icon={<Inbox className="h-4 w-4" />} label="全部對話" count={counts.all} onClick={() => selectCategory("all")} />
            <InboxNavItem active={category === "unassigned"} icon={<Bell className="h-4 w-4" />} label="未指派" count={counts.unassigned} dot onClick={() => selectCategory("unassigned")} />
            <InboxNavItem active={category === "assigned"} icon={<User className="h-4 w-4" />} label="指派給我" count={counts.assigned} onClick={() => selectCategory("assigned")} />
            <InboxNavItem active={category === "reminders"} icon={<Clock className="h-4 w-4" />} label="提醒" count={counts.reminders} onClick={() => selectCategory("reminders")} />
          </div>

          <div className="border-t border-[var(--border-soft)] px-3 py-4">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
              <span>標籤</span>
              <Link
                href="/contacts"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--ip-border)] text-base leading-none text-[var(--teal-dark)] hover:bg-white"
                aria-label="前往聯絡人管理標籤"
                title="前往聯絡人管理標籤"
              >
                +
              </Link>
            </div>
            <div className="space-y-1 text-sm">
              <InboxNavItem active={category === "favorites"} icon={<Heart className="h-4 w-4" />} label="收藏" count={counts.favorites} onClick={() => selectCategory("favorites")} />
              <InboxNavItem active={category === "hot"} icon={<Flame className="h-4 w-4" />} label="熱門名單" count={counts.hot} onClick={() => selectCategory("hot")} />
              <InboxNavItem active={category === "partners"} icon={<Handshake className="h-4 w-4" />} label="合作夥伴" count={counts.partners} onClick={() => selectCategory("partners")} />
              {tags.length > 0 ? (
                <>
                  <div className="my-2 border-t border-[var(--ip-border)]" />
                  <InboxNavItem
                    active={selectedTagId === "all"}
                    icon={<Filter className="h-4 w-4" />}
                    label="全部標籤"
                    count={tags.length}
                    onClick={() => selectTag("all")}
                  />
                  {tags.map((tag) => (
                    <InboxNavItem
                      key={tag.id}
                      active={selectedTagId === tag.id}
                      icon={<span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: tag.color }} />}
                      label={tag.name}
                      count={counts.tags[tag.id] || 0}
                      onClick={() => selectTag(tag.id)}
                    />
                  ))}
                </>
              ) : null}
            </div>
          </div>

          <div className="border-t border-[var(--border-soft)] px-3 py-4">
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">團隊</p>
            <div className="space-y-1 text-sm">
              <InboxNavItem
                active={selectedTeamMemberId === "all"}
                icon={<Users className="h-4 w-4" />}
                label="所有人"
                count={teamMembers.length}
                onClick={() => selectTeamMember("all")}
              />
              {teamMembers.map((member) => (
                <InboxNavItem
                  key={member.id}
                  active={selectedTeamMemberId === member.id || (category === "assigned" && member.id === currentUserId)}
                  icon={<User className="h-4 w-4" />}
                  label={member.name || member.email}
                  count={conversations.filter((conversation) => conversation.assignedToId === member.id).length}
                  onClick={() => selectTeamMember(member.id)}
                />
              ))}
            </div>
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-col">
          <header
            className={`relative shrink-0 flex-wrap items-center gap-2 border-b border-[var(--ip-border)] bg-white px-3 py-3 lg:flex lg:h-14 lg:flex-nowrap lg:px-5 lg:py-0 ${
              readingOnSmallScreen ? "hidden" : "flex"
            }`}
          >
            <input
              type="checkbox"
              className="mr-1 h-4 w-4 rounded border-[var(--ip-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="選取全部對話"
              aria-describedby={selectedVisibleIds.length === 0 ? "inbox-select-all-disabled-reason" : undefined}
              checked={allVisibleSelected}
              disabled={selectedVisibleIds.length === 0}
              onChange={toggleSelectAllVisible}
              data-testid="inbox-select-all"
            />
            {selectedVisibleIds.length === 0 ? (
              <span id="inbox-select-all-disabled-reason" data-testid="inbox-select-all-disabled-reason" className="sr-only">
                目前沒有可選取的對話，請先清除篩選或等待新訊息進入收件匣。
              </span>
            ) : null}
            {selectedCount > 0 ? (
              <ToolbarButton onClick={markSelectedRead}>標記已讀 {selectedCount}</ToolbarButton>
            ) : null}
            <ToolbarButton active={statusFilter === "open"} icon={<MessageCircle className="h-4 w-4" />} onClick={() => setStatusFilter((current) => (current === "open" ? "all" : "open"))}>
              {statusFilter === "open" ? "開啟對話" : "全部狀態"}
            </ToolbarButton>
            <ToolbarButton active={unreadOnly} onClick={() => setUnreadOnly((current) => !current)}>
              未讀 {counts.unread > 0 ? counts.unread : ""}
            </ToolbarButton>
            <ToolbarButton onClick={() => setSortNewest((current) => !current)}>
              {sortNewest ? "最新排序" : "最舊排序"}
            </ToolbarButton>
            <ToolbarButton active={channelFilter === "instagram"} onClick={() => setChannelFilter((current) => (current === "instagram" ? "all" : "instagram"))}>
              {channelFilter === "instagram" ? "Instagram" : "所有渠道"}
            </ToolbarButton>
            <ToolbarButton active={showFilterHint} icon={<Filter className="h-4 w-4" />} onClick={() => setShowFilterHint((current) => !current)}>
              篩選
            </ToolbarButton>
            {showFilterHint ? (
              <div
                className="fixed left-4 right-4 top-20 z-50 w-auto rounded-md border border-[var(--ip-border)] bg-white p-3 text-xs text-[var(--text-secondary)] shadow-lg sm:absolute sm:left-[468px] sm:right-auto sm:top-11 sm:w-72"
                role="dialog"
                aria-modal="false"
                aria-label="收件匣篩選"
                data-testid="inbox-filter-panel"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">收件匣篩選</p>
                    <p className="mt-1 text-[11px] leading-4 text-[var(--text-secondary)]">
                      用狀態、標籤、指派對象快速縮小對話範圍。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFilterHint(false)}
                    className="rounded-md px-2 py-1 text-[var(--text-secondary)] hover:bg-[var(--ip-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                    aria-label="關閉收件匣篩選"
                  >
                    ×
                  </button>
                </div>
                {activeFilterDescriptions.length > 0 ? (
                  <div className="mb-3 rounded-md bg-[var(--ip-surface-muted)] px-3 py-2" data-testid="inbox-active-filter-summary">
                    <p className="font-medium text-[var(--text-body)]">目前套用</p>
                    <p className="mt-1 leading-5">{activeFilterDescriptions.join("、")}</p>
                  </div>
                ) : null}
                <label className="mb-2 block">
                  <span className="mb-1 block">狀態</span>
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                    className="h-8 w-full rounded-md border border-[var(--ip-border)] bg-white px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                    data-testid="inbox-filter-status"
                  >
                    <option value="open">只看開啟對話</option>
                    <option value="all">全部狀態</option>
                  </select>
                </label>
                <label className="mb-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={unreadOnly}
                    onChange={(event) => setUnreadOnly(event.target.checked)}
                    className="h-4 w-4 rounded border-[var(--ip-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                    data-testid="inbox-filter-unread"
                  />
                  只看未讀
                </label>
                <label className="mb-2 block">
                  <span className="mb-1 block">排序</span>
                  <select
                    value={sortNewest ? "newest" : "oldest"}
                    onChange={(event) => setSortNewest(event.target.value === "newest")}
                    className="h-8 w-full rounded-md border border-[var(--ip-border)] bg-white px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                    data-testid="inbox-filter-sort"
                  >
                    <option value="newest">最新優先</option>
                    <option value="oldest">最舊優先</option>
                  </select>
                </label>
                <label className="mb-2 block">
                  <span className="mb-1 block">標籤</span>
                  <select
                    value={selectedTagId}
                    onChange={(event) => selectTag(event.target.value)}
                    className="h-8 w-full rounded-md border border-[var(--ip-border)] bg-white px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                    data-testid="inbox-filter-tag"
                  >
                    <option value="all">全部標籤</option>
                    {tags.map((tag) => (
                      <option key={tag.id} value={tag.id}>
                        {tag.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="mb-3 block">
                  <span className="mb-1 block">指派對象</span>
                  <select
                    value={selectedTeamMemberId}
                    onChange={(event) => selectTeamMember(event.target.value)}
                    className="h-8 w-full rounded-md border border-[var(--ip-border)] bg-white px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                    data-testid="inbox-filter-team"
                  >
                    <option value="all">所有人</option>
                    {teamMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name || member.email}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    resetFilters();
                  }}
                  className="h-8 w-full rounded-md border border-[var(--ip-border)] text-[var(--text-body)] hover:bg-[var(--ip-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                  data-testid="inbox-reset-filters"
                >
                  重設篩選
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilterHint(false)}
                  className="ip-btn ip-btn-primary ip-btn-sm mt-2 w-full"
                  data-testid="inbox-close-filter-panel"
                >
                  完成
                </button>
              </div>
            ) : null}
          </header>
          {notice ? (
            <div
              role={notice.tone === "danger" ? "alert" : "status"}
              data-testid="inbox-notice"
              className={`mx-5 mt-3 rounded-md border px-3 py-2 text-sm ${NOTICE_STYLES[notice.tone]}`}
            >
              {notice.message}
            </div>
          ) : null}

          <div className="grid min-h-0 flex-1 lg:grid-cols-[220px_minmax(0,1fr)_220px] xl:grid-cols-[clamp(232px,19vw,320px)_minmax(0,1fr)_clamp(232px,17vw,300px)]">
            <aside
              className={`min-h-0 overflow-auto border-r border-[var(--ip-border)] bg-white ${
                mobilePane === "list" ? "block" : "hidden lg:block"
              }`}
            >
              <div className="divide-y divide-[var(--border-soft)]">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedId(conversation.id);
                      setMobilePane("detail");
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      setSelectedId(conversation.id);
                      setMobilePane("detail");
                    }}
                    data-testid="inbox-conversation-row"
                    data-conversation-id={conversation.id}
                    className={`flex w-full gap-3 px-4 py-4 text-left bg-[var(--ip-surface-muted)] ${
                      selected?.id === conversation.id ? "bg-[var(--ip-surface-hover)]" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedConversationIds.has(conversation.id)}
                      onClick={(event) => event.stopPropagation()}
                      onChange={() => toggleConversationSelection(conversation.id)}
                      aria-label={`選取 ${conversation.contact.displayName}`}
                      className="mt-3 h-4 w-4 shrink-0 rounded border-[var(--ip-border)]"
                    />
                    <Avatar name={conversation.contact.displayName} contactId={conversation.contact.id} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{conversation.contact.displayName}</p>
                        <span className="shrink-0 whitespace-nowrap text-xs text-[var(--text-secondary)]" suppressHydrationWarning>
                          {latestAt(conversation)}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm text-[var(--text-secondary)]">{latestMessage(conversation)}</p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[var(--teal-dark)]">
                        <span>Instagram</span>
                        {conversation.isFavorite ? <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500" /> : null}
                        {conversation.reminderAt ? <Clock className="h-3.5 w-3.5 text-[var(--text-secondary)]" /> : null}
                      </div>
                    </div>
                  </div>
                ))}
                {filteredConversations.length === 0 ? (
                  <div className="px-4 py-8 text-sm text-[var(--text-secondary)]" data-testid={conversations.length === 0 ? "inbox-empty-onboarding" : "inbox-filter-empty"}>
                    {conversations.length === 0 ? (
                      <>
                        <p className="font-semibold text-[var(--text-primary)]">還沒有任何對話</p>
                        <p className="mt-2 text-xs leading-5">
                          {hasConnectedInstagram
                            ? "Instagram 已連接。收到新的私訊或留言後，對話會出現在這裡；你可以用另一個 IG 帳號傳一則私訊來測試。"
                            : "先連接 Instagram 帳號；收到第一則私訊或留言同步後，這裡會顯示可回覆、備註、指派與加標籤的對話。"}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Link
                            href={hasConnectedInstagram ? "/automations" : "/channels/connect"}
                            data-testid={hasConnectedInstagram ? "inbox-empty-open-automations" : "inbox-empty-connect-instagram"}
                            className="ip-btn ip-btn-primary ip-btn-sm"
                          >
                            {hasConnectedInstagram ? "設定自動回覆" : "連接 Instagram"}
                          </Link>
                          <Link
                            href="/dashboard"
                            data-testid="inbox-empty-open-dashboard"
                            className="ip-btn ip-btn-secondary ip-btn-sm"
                          >
                            回首頁看下一步
                          </Link>
                          <Link
                            href="/contacts"
                            data-testid="inbox-empty-manage-tags"
                            className="ip-btn ip-btn-secondary ip-btn-sm"
                          >
                            建立聯絡人標籤
                          </Link>
                        </div>
                      </>
                    ) : (
                      <>
                        <p>目前沒有符合條件的對話。</p>
                        {activeFilterDescriptions.length > 0 ? (
                          <p className="mt-2 text-xs leading-5" data-testid="inbox-empty-filter-summary">
                            目前套用：{activeFilterDescriptions.join("、")}。你可以清除篩選，或換一個關鍵字再找一次。
                          </p>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => {
                            resetFilters("已清除 Inbox 篩選條件，重新顯示全部對話。");
                          }}
                          className="ip-btn ip-btn-secondary ip-btn-sm mt-3"
                          data-testid="inbox-empty-reset-filters"
                        >
                          清除篩選並重新查看
                        </button>
                      </>
                    )}
                  </div>
                ) : null}
                {hasMore ? (
                  <div className="p-3">
                    <button
                      type="button"
                      onClick={() => void loadOlder()}
                      disabled={loadingMore}
                      data-testid="inbox-load-older"
                      className="ip-btn ip-btn-secondary w-full"
                    >
                      {loadingMore ? "載入中…" : "載入更早的對話"}
                    </button>
                  </div>
                ) : null}
              </div>
            </aside>

            <section
              className={`min-h-0 min-w-0 flex-col bg-white ${
                mobilePane === "detail" ? "flex" : "hidden lg:flex"
              }`}
            >
              {selected ? (
                <>
                  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--ip-border)] px-3 py-2 lg:min-h-[58px] lg:flex-wrap lg:px-4">
                    <div className="flex min-w-0 flex-1 items-center gap-2 lg:flex-none lg:gap-3">
                      <button
                        type="button"
                        onClick={() => setMobilePane("list")}
                        className="shrink-0 rounded-md p-1 text-[var(--text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] lg:hidden"
                        aria-label="返回清單"
                        data-testid="inbox-back-to-list"
                      >
                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <Avatar name={selected.contact.displayName} contactId={selected.contact.id} small />
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold lg:hidden" data-testid="inbox-open-contact-name">
                        {selected.contact.displayName}
                      </span>
                      <select
                        value={selected.assignedToId || ""}
                        onChange={(event) =>
                          updateConversation(
                            { assignedToId: event.target.value || null },
                            event.target.value ? "已更新對話指派對象。" : "已清除對話指派。",
                          )
                        }
                        className="rounded-md border-0 bg-transparent px-1 py-1 text-sm text-[var(--text-secondary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                        aria-label="指派對象"
                        data-testid="inbox-assignee-select"
                      >
                        <option value="">未指派</option>
                        {teamMembers.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.name || member.email}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="hidden h-4 w-4 text-[var(--text-muted)] xl:block" aria-hidden="true" />
                    </div>

                    <div className="relative ml-auto flex shrink-0 flex-col items-end gap-1 text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1 xl:gap-3">
                        {adminView ? (
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          aria-describedby="inbox-header-disabled-hint"
                          className="hidden xl:inline-flex cursor-not-allowed items-center justify-center rounded-md border border-dashed border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-1 text-[var(--text-muted)]"
                          title="視訊通話目前暫時停用，因為即時通話服務、權限控管與客服排班流程尚未完成。"
                          aria-label="視訊通話目前暫時停用，因為即時通話服務、權限控管與客服排班流程尚未完成。"
                          data-testid="inbox-video-call-button"
                        >
                          <Video className="h-5 w-5" aria-hidden="true" />
                        </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => updateConversation({ isFavorite: !selected.isFavorite })}
                          className="rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                          title={selected.isFavorite ? "取消收藏" : "收藏"}
                          aria-label={selected.isFavorite ? "取消收藏對話" : "收藏對話"}
                          data-testid="inbox-favorite-toggle"
                        >
                          <Heart className={`h-5 w-5 ${selected.isFavorite ? "fill-red-500 text-red-500" : ""}`} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setReminderOpen((current) => !current)}
                          className={
                            reminderOpen
                              ? "rounded-md border border-red-500 p-1 text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                              : "rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                          }
                          title="提醒"
                          aria-label={reminderOpen ? "關閉提醒選單" : "開啟提醒選單"}
                          data-testid="inbox-reminder-toggle"
                        >
                          <CalendarClock className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={markRead}
                          className="rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                          title="標記已讀"
                          aria-label="標記這則對話為已讀"
                          data-testid="inbox-mark-read-button"
                        >
                          <CheckCheck className="h-5 w-5" aria-hidden="true" />
                        </button>
                        {adminView ? (
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          aria-describedby="inbox-header-disabled-hint"
                          className="hidden xl:inline-flex cursor-not-allowed items-center justify-center rounded-md border border-dashed border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-1 text-[var(--text-muted)]"
                          title="更多對話操作目前暫時停用，因為批次封存、匯出、轉交與封鎖等操作仍需要完成權限與稽核紀錄。"
                          aria-label="更多對話操作目前暫時停用，因為批次封存、匯出、轉交與封鎖等操作仍需要完成權限與稽核紀錄。"
                          data-testid="inbox-more-actions-button"
                        >
                          <MoreVertical className="h-5 w-5" aria-hidden="true" />
                        </button>
                        ) : null}
                      </div>
                      {adminView ? (
                        <p id="inbox-header-disabled-hint" className="sr-only" data-testid="inbox-header-disabled-hint">
                          視訊通話與更多對話操作目前先停用，請先使用文字回覆、內部備註、指派、標籤與提醒。
                        </p>
                      ) : null}

                      {reminderOpen ? (
                        <div className="absolute right-0 top-9 z-20 w-56 rounded-md border border-[var(--ip-border)] bg-white py-2 text-sm shadow-xl" data-testid="inbox-reminder-menu">
                          <p className="px-3 py-2 text-[var(--text-secondary)]">提醒我</p>
                          {REMINDER_PRESETS.map((item) => (
                            <button
                              key={item.label}
                              type="button"
                              className="block w-full rounded-md px-3 py-2 text-left hover:bg-[var(--ip-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1"
                              onClick={() => addReminder(item.minutes)}
                              data-testid={`inbox-reminder-option-${item.minutes}`}
                            >
                              {item.label}
                            </button>
                          ))}
                          {adminView ? (
                          <>
                          <button
                            type="button"
                            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-[var(--text-muted)] hover:bg-[var(--ip-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1"
                            onClick={explainUnavailableCustomReminder}
                            aria-describedby="inbox-reminder-custom-disabled-reason"
                            title="自訂日期與時間提醒屬於受控開通功能，請先使用固定提醒時段。"
                            aria-label="自訂日期與時間提醒屬於受控開通功能，請先使用固定提醒時段。"
                            data-testid="inbox-reminder-custom-disabled"
                          >
                            <CalendarClock className="h-4 w-4" />
                            自訂日期與時間（受控開通）
                          </button>
                          <p id="inbox-reminder-custom-disabled-reason" className="sr-only">
                            自訂提醒需完成時區、排程與通知稽核；目前請先使用固定提醒時段。
                          </p>
                          </>
                          ) : null}
                          {selected.reminderAt ? (
                          <button
                            type="button"
                              className="block w-full rounded-md px-3 py-2 text-left text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-1"
                              onClick={clearReminder}
                              data-testid="inbox-reminder-clear"
                            >
                              清除提醒
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="hidden border-b border-[var(--ip-border)] px-5 py-3 roomy:block">
                    <div className="inline-flex items-center gap-2 border-b-2 border-[var(--primary)] pb-2 text-sm font-semibold">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-orange-400 text-[10px] text-white">
                        IG
                      </span>
                      Instagram
                    </div>
                  </div>

                  <MessageScroller key={selected.id}>
                    <p className="mb-5 text-center text-xs text-[var(--text-muted)]">今天</p>
                    <div className="space-y-4">
                      {selected.messages.map((message) => (
                        <div
                          key={message.id}
                          className={
                            message.messageType === "system"
                              ? "flex justify-center"
                              : message.direction === "outbound"
                                ? "flex justify-end"
                                : "flex justify-start"
                          }
                        >
                          <div
                            className={`max-w-[72%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                              message.messageType === "system"
                                ? "border border-amber-200 bg-amber-50 text-amber-900"
                                : message.direction === "outbound"
                                  ? "bg-[var(--primary-soft)] text-[var(--text-primary)]"
                                  : "bg-[var(--ip-surface-hover)] text-[var(--text-primary)]"
                            }`}
                          >
                            {message.messageType === "system" ? (
                              <p className="mb-1 text-xs font-semibold text-amber-700">內部備註</p>
                            ) : null}
                            {readInstagramAttachment(message.payloadJson)?.type === "image" ? (
                              <InstagramImage
                                src={`/api/messages/${message.id}/image`}
                                alt="對方傳送的圖片"
                                className="mb-1 max-h-72 max-w-full rounded-md object-contain"
                                fallback={<p className="text-xs text-[var(--text-secondary)]">圖片已無法顯示，請到 Instagram 查看。</p>}
                              />
                            ) : null}
                            <MessageBody message={message} />
                            <p className="mt-1 text-right text-[11px] text-[var(--text-muted)]" suppressHydrationWarning>
                              {formatDateTimeLabel(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </MessageScroller>

                  <div className="border-t border-[var(--ip-border)] bg-white">
                    <div className="flex border-b border-[var(--border-soft)] px-4">
                      <button
                        type="button"
                        onClick={() => setActiveTab("reply")}
                        className={`px-3 py-2 text-sm roomy:py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${activeTab === "reply" ? "border-b-2 border-[var(--primary)] text-[var(--text-primary)]" : "text-[var(--text-secondary)]"}`}
                        aria-pressed={activeTab === "reply"}
                      >
                        回覆
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("note")}
                        className={`px-3 py-2 text-sm roomy:py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${activeTab === "note" ? "border-b-2 border-[var(--primary)] text-[var(--text-primary)]" : "text-[var(--text-secondary)]"}`}
                        aria-pressed={activeTab === "note"}
                      >
                        備註
                      </button>
                    </div>
                    <div className="p-3 roomy:p-4">
                      <textarea
                        value={text}
                        onChange={(event) => updateDraft(event.target.value)}
                        className="h-14 w-full resize-none roomy:h-20 rounded-md border border-transparent bg-white px-2 py-2 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-soft)]"
                        placeholder={activeTab === "reply" ? "在這裡回覆" : "輸入內部備註"}
                        data-testid="inbox-composer-textarea"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-[var(--text-secondary)] xl:gap-3">
                          <ComposerIconButton label="表情符號" onClick={appendEmoji} icon={<Smile className="h-5 w-5" />} />
                          {adminView ? (
                          <>
                          <ComposerIconButton
                            label="圖片上傳"
                            onClick={() => explainUnavailableComposerFeature("圖片上傳")}
                            icon={<ImageIcon className="h-5 w-5" />}
                            unavailable
                          />
                          <ComposerIconButton
                            label="語音訊息"
                            onClick={() => explainUnavailableComposerFeature("語音訊息")}
                            icon={<Mic className="h-5 w-5" />}
                            unavailable
                          />
                          </>
                          ) : null}
                          <ComposerIconButton label="AI 回覆建議" onClick={applyReplySuggestion} icon={<Bot className="h-5 w-5" />} />
                        </div>
                        <button
                          type="button"
                          onClick={sendMessage}
                          disabled={!text.trim()}
                          title={!text.trim() ? composerDisabledReason : undefined}
                          aria-describedby={!text.trim() ? "inbox-composer-disabled-reason" : undefined}
                          className="ip-btn ip-btn-primary ml-auto whitespace-nowrap"
                          data-testid="inbox-send-message"
                        >
                          {activeTab === "note" ? "儲存內部備註" : <span>傳送<span className="lg:max-xl:sr-only">到 Instagram</span></span>}
                          <Send aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </div>
                      {!text.trim() ? (
                        <p id="inbox-composer-disabled-reason" className="sr-only text-xs leading-5 text-[var(--text-secondary)] roomy:not-sr-only roomy:mt-2" data-testid="inbox-composer-disabled-reason">
                          {composerDisabledReason}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </>
              ) : (
                <p className="p-6 text-sm text-[var(--text-secondary)]">目前沒有可顯示的對話。</p>
              )}
            </section>

            <aside
              className={`min-h-0 overflow-auto border-l border-[var(--ip-border)] bg-white ${
                mobilePane === "contact" ? "block" : "hidden lg:block"
              }`}
            >
              {selected ? (
                <ContactPanel
                  key={`${selected.id}:${(selected.contact.fieldValues || []).map((item) => `${item.definition.id}:${item.value}`).join("|")}`}
                  selected={selected}
                  tags={tags}
                  fieldDefinitions={fieldDefinitions}
                  hotTag={hotTag}
                  partnerTag={partnerTag}
                  addTag={addTag}
                  removeTag={removeTag}
                  toggleSystemTag={toggleSystemTag}
                  onFieldDefinitionsChange={setFieldDefinitions}
                  onRefresh={() => refresh(selected.id)}
                  onNotice={showNotice}
                  allowSequenceSubscription={allowSequenceSubscription}
                />
              ) : null}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function InboxNavItem({
  icon,
  label,
  count,
  active = false,
  dot = false,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  count?: number;
  active?: boolean;
  dot?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
        active ? "bg-[var(--primary-soft)] font-semibold text-[var(--text-primary)]" : "text-[var(--text-body)] hover:bg-[var(--ip-surface-hover)]"
      }`}
    >
      <span className="text-[var(--text-secondary)]">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" /> : null}
      {typeof count === "number" ? <span className="text-xs text-[var(--text-secondary)]">{count}</span> : null}
    </button>
  );
}

function ToolbarButton({
  children,
  icon,
  active = false,
  onClick,
}: {
  children: ReactNode;
  icon?: ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
        active
          ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--teal-dark)]"
          : "border-[var(--ip-border)] bg-white text-[var(--text-body)] hover:bg-[var(--ip-surface-muted)]"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function ComposerIconButton({
  label,
  icon,
  onClick,
  unavailable = false,
}: {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  unavailable?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md p-1 hover:bg-[var(--ip-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
        unavailable ? "cursor-not-allowed border border-dashed border-[var(--ip-border)] bg-[var(--ip-surface-muted)] text-[var(--text-muted)]" : ""
      }`}
      aria-label={unavailable ? `${label}，暫時停用` : label}
      title={unavailable ? `${label} 暫時停用，點擊可查看原因` : label}
    >
      {icon}
    </button>
  );
}

/**
 * Opens at the newest message and stays there while messages arrive or pictures finish loading,
 * unless the reader has scrolled up. Give it a key per conversation so each one starts at the end.
 */
function MessageScroller({ children }: { children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const followNewest = useRef(true);
  const lastTop = useRef(0);

  useEffect(() => {
    const box = boxRef.current;
    const content = contentRef.current;
    if (!box || !content) return;
    const observer = new ResizeObserver(() => {
      if (followNewest.current) box.scrollTop = box.scrollHeight;
    });
    observer.observe(content);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  function trackReader() {
    const box = boxRef.current;
    if (!box) return;
    const nearEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    if (nearEnd) followNewest.current = true;
    else if (box.scrollTop < lastTop.current) followNewest.current = false;
    lastTop.current = box.scrollTop;
  }

  return (
    <div ref={boxRef} onScroll={trackReader} className="min-h-0 flex-1 overflow-auto px-6 py-5" data-testid="inbox-messages">
      <div ref={contentRef}>{children}</div>
    </div>
  );
}

/** Shows nothing until the picture has really loaded, so a missing one never looks broken. */
function InstagramImage({ src, alt, className, fallback }: { src: string; alt: string; className: string; fallback?: ReactNode }) {
  const [failedSrc, setFailedSrc] = useState("");
  if (failedSrc === src) return fallback || null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- served by our own API route, already sized by Instagram
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      ref={(image) => {
        // The error can fire before React attaches its handler on the first page load.
        if (image?.complete && image.naturalWidth === 0) setFailedSrc(src);
      }}
      onError={() => setFailedSrc(src)}
    />
  );
}

function Avatar({
  name,
  contactId,
  small = false,
  large = false,
  testId,
}: {
  name: string;
  contactId?: string;
  small?: boolean;
  large?: boolean;
  testId?: string;
}) {
  return (
    <div
      data-testid={testId}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-orange-300 to-amber-500 font-bold text-white ${
        large ? "h-28 w-28 text-3xl" : small ? "h-7 w-7 text-xs" : "h-10 w-10 text-sm"
      }`}
      aria-label={`${name} 的聯絡人頭像`}
    >
      {initials(name)}
      {contactId ? (
        <InstagramImage key={contactId} src={`/api/contacts/${contactId}/avatar`} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
    </div>
  );
}

/** A card with buttons sent by another account's bot. The buttons only work in Instagram. */
function MessageBody({ message }: { message: Conversation["messages"][number] }) {
  const card = readInstagramCard(message.payloadJson);
  if (!card) return <p className="whitespace-pre-wrap">{message.text || "空白訊息"}</p>;
  return (
    <div data-testid="inbox-message-card">
      <p className="whitespace-pre-wrap break-words">{card.text || "按鈕卡片"}</p>
      {card.buttons.length > 0 ? (
        <>
          <ul className="mt-2 space-y-1">
            {card.buttons.map((button, index) => (
              <li key={index} className="rounded-md border border-[var(--ip-border)] bg-white px-2 py-1 text-center text-xs text-[var(--text-secondary)]">
                {button}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">按鈕請到 Instagram 點選</p>
        </>
      ) : null}
    </div>
  );
}

function MobileChip({
  children,
  active = false,
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
        active ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--teal-dark)]" : "border-[var(--ip-border)] bg-white text-[var(--text-body)]"
      }`}
    >
      {children}
    </button>
  );
}

function MobilePaneButton({
  children,
  active = false,
  disabled = false,
  disabledReason,
  testId,
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  testId?: string;
  onClick?: () => void;
}) {
  const disabledReasonId = disabled && disabledReason && testId ? `${testId}-disabled-reason` : undefined;

  return (
    <span className="min-w-0">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-describedby={disabledReasonId}
        title={disabledReason}
        data-testid={testId}
        className={`w-full rounded-md border px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
          active
            ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--teal-dark)]"
            : "border-[var(--ip-border)] bg-white text-[var(--text-body)]"
        } disabled:cursor-not-allowed disabled:border-[var(--border-soft)] disabled:bg-[var(--ip-surface-muted)] disabled:text-[var(--text-muted)]`}
      >
        {children}
      </button>
      {disabledReasonId ? (
        <span id={disabledReasonId} data-testid={disabledReasonId} className="sr-only">
          {disabledReason}
        </span>
      ) : null}
    </span>
  );
}

function formatConsentStatus(consentStatus?: string) {
  if (consentStatus === "opted_in") {
    return { label: "已訂閱", tone: "text-green-700" };
  }
  if (consentStatus === "opted_out") {
    return { label: "已退訂", tone: "text-red-700" };
  }
  return { label: "訂閱狀態未確認", tone: "text-[var(--text-secondary)]" };
}

function ContactPanel({
  selected,
  tags,
  fieldDefinitions,
  hotTag,
  partnerTag,
  addTag,
  removeTag,
  toggleSystemTag,
  onFieldDefinitionsChange,
  onRefresh,
  onNotice,
  allowSequenceSubscription,
}: {
  selected: Conversation;
  tags: Tag[];
  fieldDefinitions: ContactFieldDefinition[];
  hotTag?: Tag;
  partnerTag?: Tag;
  addTag: (tagId: string) => void;
  removeTag: (tagId: string) => void;
  toggleSystemTag: (tag: Tag | undefined) => void;
  onFieldDefinitionsChange: (fields: ContactFieldDefinition[]) => void;
  onRefresh: () => void;
  onNotice: (tone: InboxNotice["tone"], message: string) => void;
  allowSequenceSubscription: boolean;
}) {
  const adminView = useAdminView();
  const selectedTagIds = new Set(selected.contact.tags.map(({ tag }) => tag.id));
  const [contactActionsOpen, setContactActionsOpen] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() =>
    Object.fromEntries((selected.contact.fieldValues || []).map((item) => [item.definition.id, item.value])),
  );
  const consentState = formatConsentStatus(selected.contact.consentStatus);
  const canCreateCustomField = Boolean(newFieldLabel.trim());

  async function createField() {
    const label = newFieldLabel.trim();
    if (!label) return;
    const asciiKey = label
      .normalize("NFKD")
      .replace(/[^\w]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40);
    const key = /^[a-zA-Z]/.test(asciiKey) ? asciiKey : `field_${Date.now().toString(36)}`;
    const response = await fetch("/api/contact-fields", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key, label, type: "text" }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      onNotice("danger", typeof data.error === "string" ? data.error : "新增自訂欄位失敗。");
      return;
    }
    onFieldDefinitionsChange([...fieldDefinitions, data]);
    setNewFieldLabel("");
    onNotice("success", "自訂欄位已新增。");
  }

  async function saveField(definitionId: string) {
    const response = await fetch(`/api/contacts/${selected.contact.id}/fields`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ definitionId, value: fieldValues[definitionId] || "" }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      onNotice("danger", typeof data.error === "string" ? data.error : "儲存自訂欄位失敗。");
      return;
    }
    onRefresh();
    onNotice("success", "自訂欄位已儲存。");
  }

  return (
    <div className="h-full overflow-auto">
      <div className="relative border-b border-[var(--ip-border)] p-4 text-right">
        <button
          type="button"
          onClick={() => setContactActionsOpen((current) => !current)}
          className="ml-auto flex rounded-md border border-transparent p-1 text-[var(--text-secondary)] hover:border-[var(--ip-border)] hover:bg-[var(--ip-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
          aria-expanded={contactActionsOpen}
          aria-label="更多聯絡人操作"
          data-testid="inbox-contact-actions-button"
        >
          <MoreVertical className="h-5 w-5" aria-hidden="true" />
        </button>
        {contactActionsOpen ? (
          <div
            className="absolute right-4 top-11 z-20 w-56 rounded-md border border-[var(--ip-border)] bg-white p-2 text-left text-sm shadow-xl"
            data-testid="inbox-contact-actions-menu"
          >
            <Link
              href={`/contacts/${selected.contact.id}`}
              className="block rounded-md px-3 py-2 text-[var(--teal-dark)] hover:bg-[var(--ip-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1"
            >
              開啟聯絡人詳情
            </Link>
            {adminView ? (
            <>
            <button
              type="button"
              disabled
              aria-disabled="true"
              aria-describedby="inbox-contact-export-disabled-reason"
              title="匯出聯絡人資料目前已暫時停用，需完成匯出權限、資料遮罩與稽核紀錄後再開放。"
              data-testid="inbox-contact-export-disabled"
              className="mt-1 block w-full cursor-not-allowed rounded-md px-3 py-2 text-left text-[var(--text-muted)] disabled:hover:bg-transparent"
            >
              匯出聯絡人資料
            </button>
            <p id="inbox-contact-export-disabled-reason" className="sr-only">
              匯出目前先停用，等匯出權限、資料遮罩與稽核紀錄完成後再開放。
            </p>
            <button
              type="button"
              disabled
              aria-disabled="true"
              aria-describedby="inbox-contact-block-disabled-reason"
              title="封鎖或解除訂閱操作目前已暫時停用，需確認 Instagram 同步規則與客服審核流程後再開放。"
              data-testid="inbox-contact-block-disabled"
              className="block w-full cursor-not-allowed rounded-md px-3 py-2 text-left text-[var(--text-muted)] disabled:hover:bg-transparent"
            >
              封鎖 / 解除訂閱
            </button>
            <p id="inbox-contact-block-disabled-reason" className="sr-only">
              封鎖 / 解除訂閱目前先停用，等 Instagram 同步規則與客服審核流程完成後再開放。
            </p>
            </>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="border-b border-[var(--ip-border)] px-4 py-6 text-center">
        <div className="flex justify-center">
          <Avatar name={selected.contact.displayName} contactId={selected.contact.id} large testId="inbox-contact-avatar" />
        </div>
        <p className={`mt-4 text-sm font-medium ${consentState.tone}`}>{consentState.label}</p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">訂閱狀態管理將在聯絡人詳情頁完成，這裡先維持唯讀摘要。</p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          最近來訊：{selected.contact.lastInboundAt ? formatDateTimeLabel(selected.contact.lastInboundAt) : "尚無"}
        </p>
        <InstagramProfileFacts metadata={selected.contact.metadataJson} />
        <p className="mt-1 break-all text-sm font-medium text-[var(--teal-dark)]">
          {selected.contact.username ? `@${selected.contact.username}` : selected.contact.displayName}
        </p>
        <Link
          href={`/contacts/${selected.contact.id}`}
          className="ip-btn ip-btn-secondary ip-btn-sm mt-4"
        >
          所有渠道紀錄
        </Link>
      </div>

      {adminView ? (
      <PanelSection title="自動化">
        <button
          type="button"
          disabled
          aria-disabled="true"
          aria-describedby="inbox-automation-pause-disabled-reason"
          title="自動化暫停屬於受控開通功能，需先完成流程級控制與稽核設計。"
          data-testid="inbox-automation-pause-disabled"
          className="h-9 w-full cursor-not-allowed rounded-md border border-dashed border-[var(--ip-border)] bg-[var(--ip-surface-muted)] text-sm text-[var(--text-muted)]"
        >
          暫停
        </button>
        <p id="inbox-automation-pause-disabled-reason" className="sr-only">
          自動化暫停需要先完成流程級控制與稽核設計；目前請直接到自動化頁調整流程。
        </p>
      </PanelSection>
      ) : null}

      <PanelSection title="快速分類">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => toggleSystemTag(hotTag)}
            data-testid="inbox-quick-hot-tag"
            className="ip-btn ip-btn-secondary ip-btn-sm whitespace-nowrap"
          >
            <Flame className="h-4 w-4 text-[var(--teal-dark)]" aria-hidden="true" />
            {hotTag && selectedTagIds.has(hotTag.id) ? "移出熱門" : "加入熱門"}
          </button>
          <button
            type="button"
            onClick={() => toggleSystemTag(partnerTag)}
            data-testid="inbox-quick-partner-tag"
            className="ip-btn ip-btn-secondary ip-btn-sm whitespace-nowrap"
          >
            <Handshake className="h-4 w-4 text-[var(--teal-dark)]" aria-hidden="true" />
            {partnerTag && selectedTagIds.has(partnerTag.id) ? "移出夥伴" : "加入夥伴"}
          </button>
        </div>
      </PanelSection>

      <PanelSection
        title="聯絡人標籤"
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <select
              value=""
              onChange={(event) => addTag(event.target.value)}
              data-testid="inbox-apply-tag-select"
              className="h-8 rounded-md border border-[var(--ip-border)] bg-white px-2 text-xs text-[var(--text-body)] hover:bg-[var(--ip-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              aria-label="套用既有標籤"
            >
              <option value="">套用既有標籤</option>
              {tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <ContactTagCreateButton
              variant="inline"
              buttonLabel="建立新標籤"
              modalDescription="建立後會套用到目前選取的聯絡人，也會同步出現在標籤清單。"
              onCreated={async (tag) => addTag(tag.id)}
            />
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {selected.contact.tags.map(({ tag }) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => removeTag(tag.id)}
              className="rounded-full px-2 py-1 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
              style={{ backgroundColor: tag.color }}
              title="移除標籤"
              data-testid={`inbox-contact-tag-${tag.name}`}
            >
              {tag.name}
            </button>
          ))}
          {selected.contact.tags.length === 0 ? <p className="text-sm text-[var(--text-muted)]">尚未加入標籤</p> : null}
        </div>
      </PanelSection>

      {allowSequenceSubscription || adminView ? (
      <PanelSection
        title="訂閱到序列"
        action={
          allowSequenceSubscription ? (
            <Link href="/sequences" className="rounded-sm text-xs text-[var(--teal-dark)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2">
              訂閱
            </Link>
          ) : (
            <div className="text-right">
              <button
                type="button"
                disabled
                aria-disabled="true"
                aria-describedby="inbox-sequence-subscribe-disabled-reason"
                title="序列功能目前只在完整版本開放。正式營運版先聚焦收件匣、聯絡人、Instagram 設定、分析與自動化核心流程。"
                data-testid="inbox-sequence-subscribe-disabled"
                className="rounded-full border border-[var(--ip-border)] px-2 py-0.5 text-[11px] text-[var(--text-muted)] disabled:cursor-not-allowed disabled:bg-[var(--ip-surface-muted)] disabled:hover:bg-[var(--ip-surface-muted)]"
              >
                完整版功能
              </button>
              <p id="inbox-sequence-subscribe-disabled-reason" className="sr-only">
                序列只在完整版本開放，這裡先保留清楚說明，不再假裝可直接訂閱。
              </p>
            </div>
          )
        }
      >
        <p className="text-sm text-[var(--text-muted)]">尚未訂閱序列</p>
      </PanelSection>
      ) : null}

      <PanelSection title="訂閱來源">
        <span className="ip-badge ip-badge-info">Instagram</span>
      </PanelSection>

      <PanelSection title="系統欄位">
        <SystemField label="名字" value={selected.contact.displayName || NOT_SET} />
        <SystemField label="姓氏" value={NOT_SET} />
        <SystemField label="電子郵件" value={selected.contact.email || NOT_SET} />
        <SystemField label="電話" value={selected.contact.phone || NOT_SET} />
      </PanelSection>
      <PanelSection title="自訂欄位">
        <div className="space-y-3">
          {fieldDefinitions.map((field) => (
            <label key={field.id} className="block text-sm">
              <span className="mb-1 block text-[var(--text-secondary)]">{field.label}</span>
              <div className="flex gap-2">
                <input
                  value={fieldValues[field.id] || ""}
                  onChange={(event) => setFieldValues((current) => ({ ...current, [field.id]: event.target.value }))}
                  className="min-w-0 flex-1 rounded-md border border-[var(--ip-border)] px-2 py-1.5 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-soft)]"
                />
                <button
                  type="button"
                  onClick={() => saveField(field.id)}
                  className="ip-btn ip-btn-secondary ip-btn-sm"
                >
                  儲存
                </button>
              </div>
            </label>
          ))}
          {fieldDefinitions.length === 0 ? <p className="text-sm text-[var(--text-muted)]">尚未建立自訂欄位。</p> : null}
          <div className="flex gap-2 border-t border-[var(--border-soft)] pt-3">
            <input
              value={newFieldLabel}
              onChange={(event) => setNewFieldLabel(event.target.value)}
              placeholder="新增欄位，例如：課程興趣"
              aria-label="新增自訂欄位名稱"
              data-testid="inbox-new-field-label"
              className="min-w-0 flex-1 rounded-md border border-[var(--ip-border)] px-2 py-1.5 text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-soft)]"
            />
            <button
              type="button"
              onClick={createField}
              disabled={!canCreateCustomField}
              title={canCreateCustomField ? undefined : "請先輸入欄位名稱。"}
              data-testid="inbox-create-field-button"
              className="ip-btn ip-btn-primary ip-btn-sm"
            >
              新增
            </button>
          </div>
          {!canCreateCustomField ? (
            <p className="text-xs leading-5 text-[var(--text-muted)]" data-testid="inbox-create-field-disabled-reason">
              請先輸入欄位名稱，才會建立新的自訂欄位。
            </p>
          ) : null}
        </div>
      </PanelSection>
    </div>
  );
}

function InstagramProfileFacts({ metadata }: { metadata: unknown }) {
  const profile = (metadata as { instagramProfile?: { followerCount?: number; verified?: boolean; followsYou?: boolean } } | null)?.instagramProfile;
  const facts = [
    typeof profile?.followerCount === "number" ? `粉絲 ${profile.followerCount.toLocaleString("zh-TW")}` : "",
    profile?.verified ? "已認證帳號" : "",
    typeof profile?.followsYou === "boolean" ? (profile.followsYou ? "已追蹤你" : "尚未追蹤你") : "",
  ].filter(Boolean);
  if (facts.length === 0) return null;
  return (
    <p className="mt-2 text-sm text-[var(--text-secondary)]" data-testid="inbox-contact-instagram-facts">
      {facts.join(" · ")}
    </p>
  );
}

function PanelSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-[var(--ip-border)] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function SystemField({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-2 rounded-full border border-[var(--ip-border)] px-3 py-1.5 text-sm text-[var(--text-secondary)]">
      {label}: <span className={value === NOT_SET ? "text-[var(--text-muted)]" : "text-[var(--text-primary)]"}>{value}</span>
    </div>
  );
}
