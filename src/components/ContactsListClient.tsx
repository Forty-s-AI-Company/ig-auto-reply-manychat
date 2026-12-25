"use client";

import Link from "next/link";
import { Filter, Plus, Search, Tags, Users, X } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ContactTagCreateButton } from "@/components/ContactTagCreateButton";
import { getContactsEmptyState } from "@/lib/contacts-empty-state";

type ContactTag = {
  id: string;
  name: string;
  color: string;
};

type ContactRow = {
  id: string;
  displayName: string;
  username?: string | null;
  externalId: string;
  channelName: string;
  consentStatus: string;
  consentLabel: string;
  tags: ContactTag[];
  conversationsCount: number;
  lastInteractionLabel: string;
};

type ContactsListClientProps = {
  contacts: ContactRow[];
  tags: ContactTag[];
  totalContacts: number;
  subscribedCount: number;
  unknownCount: number;
  filteredContactCount: number;
  workspaceContactCount: number;
  isChannelScoped: boolean;
  hasConnectedInstagram: boolean;
  q: string;
  status: string;
  tagId: string;
};

const statusOptions = [
  { value: "", label: "全部狀態" },
  { value: "opted_in", label: "已訂閱" },
  { value: "unknown", label: "未知狀態" },
  { value: "opted_out", label: "已取消訂閱" },
];

function buildContactHref(pathname: string, updates: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(updates)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function ContactsListClient({
  contacts,
  tags,
  totalContacts,
  subscribedCount,
  unknownCount,
  filteredContactCount,
  workspaceContactCount,
  isChannelScoped,
  hasConnectedInstagram,
  q,
  status,
  tagId,
}: ContactsListClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [draftStatus, setDraftStatus] = useState(status);
  const [draftTagId, setDraftTagId] = useState(tagId);
  const [batchTagId, setBatchTagId] = useState(tags[0]?.id || "");
  const [isSegmentDialogOpen, setIsSegmentDialogOpen] = useState(false);
  const [segmentName, setSegmentName] = useState("Contacts 篩選分眾");
  const [segmentDescription, setSegmentDescription] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isPending, startTransition] = useTransition();

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const visibleIds = contacts.map((contact) => contact.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedSet.has(id));
  const activeTag = tags.find((tag) => tag.id === tagId);
  const activeStatusLabel = statusOptions.find((option) => option.value === status)?.label || status;
  const activeFilterLabels = useMemo(() => {
    const labels: string[] = [];
    if (q.trim()) labels.push(`搜尋「${q.trim()}」`);
    if (status) labels.push(`狀態：${activeStatusLabel}`);
    if (activeTag) labels.push(`標籤：${activeTag.name}`);
    return labels;
  }, [q, status, activeStatusLabel, activeTag]);
  const hasActiveFilters = activeFilterLabels.length > 0;
  const resetFiltersHref = buildContactHref(pathname, {});
  const emptyState = getContactsEmptyState({
    activeFilterLabels,
    isChannelScoped,
    workspaceContactCount,
    hasConnectedInstagram,
  });
  const batchTagDisabledReason =
    tags.length === 0
      ? "請先建立標籤，才能批次加入或移除標籤。"
      : !batchTagId
        ? "請先選擇要套用的標籤。"
        : "";
  const batchActionDisabledReason = isPending ? "正在處理批次標籤操作，請稍候。" : batchTagDisabledReason;
  const createSegmentDisabledReason =
    filteredContactCount === 0
      ? hasActiveFilters
        ? "目前篩選條件沒有任何聯絡人，請先清除或調整條件後再建立分眾。"
        : "目前還沒有聯絡人，請先連接 Instagram 或匯入資料後再建立分眾。"
      : "";

  useEffect(() => {
    queueMicrotask(() => setIsHydrated(true));
  }, []);

  function updateFilters(nextStatus: string, nextTagId: string, nextQ = q) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextQ.trim()) params.set("q", nextQ.trim());
    else params.delete("q");
    if (nextStatus) params.set("status", nextStatus);
    else params.delete("status");
    if (nextTagId) params.set("tag", nextTagId);
    else params.delete("tag");
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
    setSelectedIds([]);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateFilters(status, tagId, String(formData.get("q") || ""));
  }

  function applyFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateFilters(draftStatus, draftTagId);
    setIsFilterOpen(false);
  }

  function toggleContact(id: string) {
    setMessage("");
    setError("");
    setSelectedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function toggleAllVisible() {
    setMessage("");
    setError("");
    if (allVisibleSelected) {
      setSelectedIds((current) => current.filter((id) => !visibleIds.includes(id)));
      return;
    }
    setSelectedIds((current) => Array.from(new Set([...current, ...visibleIds])));
  }

  async function batchAddTag() {
    setMessage("");
    setError("");
    if (selectedIds.length === 0) {
      setError("請先勾選聯絡人。");
      return;
    }
    if (!batchTagId) {
      setError("請先選擇要加入的標籤。");
      return;
    }

    try {
      const response = await fetch("/api/contacts/batch-tags", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ contactIds: selectedIds, tagId: batchTagId }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "批次加標籤失敗。");

      setSelectedIds([]);
      setMessage(`已為 ${data.count || selectedIds.length} 位聯絡人加入標籤。`);
      startTransition(() => router.refresh());
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "批次加標籤失敗。");
    }
  }

  async function batchRemoveTag() {
    setMessage("");
    setError("");
    if (selectedIds.length === 0) {
      setError("請先勾選聯絡人。");
      return;
    }
    if (!batchTagId) {
      setError("請先選擇要移除的標籤。");
      return;
    }

    try {
      const response = await fetch("/api/contacts/batch-tags", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ contactIds: selectedIds, tagId: batchTagId }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "批次移除標籤失敗。");

      setSelectedIds([]);
      setMessage(`已從 ${data.count || 0} 位聯絡人移除標籤。`);
      startTransition(() => router.refresh());
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "批次移除標籤失敗。");
    }
  }

  async function createSegmentFromCurrentFilter() {
    setMessage("");
    setError("");
    const name = segmentName.trim();
    if (!name) {
      setError("請輸入分眾名稱。");
      return;
    }

    try {
      const response = await fetch("/api/contacts/segments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          description: segmentDescription.trim() || null,
          q,
          status: status || null,
          tagId: tagId || null,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "建立分眾失敗。");

      setIsSegmentDialogOpen(false);
      setMessage(`已建立分眾「${data.name || name}」。`);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "建立分眾失敗。");
    }
  }

  async function loadDemoContact() {
    setMessage("");
    setError("");
    setDemoLoading(true);
    try {
      const response = await fetch("/api/contacts/demo", { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.contactId) {
        throw new Error(typeof data.error === "string" ? data.error : "載入示範聯絡人失敗。");
      }
      setMessage("已載入示範聯絡人。");
      router.push(`/contacts/${data.contactId}`);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "載入示範聯絡人失敗。");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div
      className="flex min-h-[calc(100vh-100px)] overflow-hidden rounded-lg border border-[#d7dbe0] bg-white lg:h-[calc(100vh-100px)] lg:min-h-0"
      data-testid="contacts-list-client"
      data-ready={isHydrated ? "true" : "false"}
    >
      <aside className="hidden w-[260px] shrink-0 border-r border-[#d7dbe0] bg-[#f7f7f7] lg:block">
        <div className="space-y-1 p-3 text-sm">
          <ContactNavLink
            href={buildContactHref(pathname, { q })}
            active={!status && !tagId}
            icon={<Users className="h-4 w-4" />}
            label="全部聯絡人"
            count={totalContacts}
          />
          <ContactNavLink
            href={buildContactHref(pathname, { q, status: "opted_in" })}
            active={status === "opted_in"}
            icon={<Users className="h-4 w-4" />}
            label="已訂閱"
            count={subscribedCount}
          />
          <ContactNavLink
            href={buildContactHref(pathname, { q, status: "unknown" })}
            active={status === "unknown"}
            icon={<Users className="h-4 w-4" />}
            label="未知狀態"
            count={unknownCount}
          />
        </div>
        <div className="border-t border-[#e4e7ec] px-3 py-4">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#667085]">
            <span>標籤</span>
            <ContactTagCreateButton />
          </div>
          <div className="space-y-1">
            {tags.map((tag) => (
              <ContactNavLink
                key={tag.id}
                href={buildContactHref(pathname, { q, status, tag: tag.id })}
                active={tagId === tag.id}
                icon={<Tags className="h-4 w-4" />}
                label={tag.name}
              />
            ))}
            {tags.length === 0 ? <p className="px-3 py-2 text-sm text-[#98a2b3]">尚未建立標籤</p> : null}
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-auto shrink-0 flex-col gap-3 border-b border-[#d7dbe0] px-5 py-3 lg:h-14 lg:flex-row lg:items-center lg:justify-between lg:py-0">
          <form onSubmit={submitSearch} className="relative w-full max-w-xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98a2b3]" aria-hidden="true" />
            <input
              name="q"
              aria-label="搜尋聯絡人"
              autoComplete="off"
              defaultValue={q}
              placeholder="搜尋姓名、Instagram username、Email…"
              className="h-9 w-full rounded-md border border-[#d7dbe0] bg-white pl-9 pr-3 text-sm outline-none focus:border-[#006fe6] focus:ring-2 focus:ring-[#dbeafe] focus-visible:outline-none"
            />
          </form>
          <div className="relative flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
            <button
              type="button"
              onClick={() => setIsFilterOpen((current) => !current)}
              data-testid="contacts-filter-button"
              className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#344054] hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 sm:flex-none"
              aria-expanded={isFilterOpen}
            >
              <Filter className="h-4 w-4" aria-hidden="true" />
              篩選
              {status || tagId ? <span className="rounded-full bg-[#eef6ff] px-1.5 py-0.5 text-xs text-[#006fe6]">已套用</span> : null}
            </button>
            <Link href="/tags" className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md bg-[#006fe6] px-3 text-sm font-medium text-white hover:bg-[#0057b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 sm:flex-none">
              <Plus className="h-4 w-4" aria-hidden="true" />
              新增標籤
            </Link>
            <button
              type="button"
              onClick={() => {
                if (createSegmentDisabledReason) return;
                setSegmentName(activeTag ? `${activeTag.name} 分眾` : q ? `${q} 搜尋分眾` : "Contacts 篩選分眾");
                setSegmentDescription("由聯絡人目前篩選條件建立。");
                setIsSegmentDialogOpen(true);
              }}
              disabled={Boolean(createSegmentDisabledReason)}
              aria-disabled={Boolean(createSegmentDisabledReason)}
              aria-describedby={createSegmentDisabledReason ? "contacts-create-segment-disabled-reason" : undefined}
              title={createSegmentDisabledReason || undefined}
              data-testid="contacts-create-segment-button"
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#344054] hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-[#e4e7ec] disabled:bg-[#f8fafc] disabled:text-[#98a2b3] sm:w-auto"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              建立分眾
            </button>
            {createSegmentDisabledReason ? (
              <p id="contacts-create-segment-disabled-reason" data-testid="contacts-create-segment-disabled-reason" className="w-full text-xs leading-5 text-[#b54708]">
                {createSegmentDisabledReason}
              </p>
            ) : null}

            {isFilterOpen ? (
              <form
                onSubmit={applyFilter}
                className="absolute right-0 top-11 z-20 w-[min(360px,calc(100vw-2rem))] rounded-lg border border-[#d7dbe0] bg-white p-4 shadow-xl"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#111827]">篩選聯絡人</h2>
                  <button type="button" onClick={() => setIsFilterOpen(false)} aria-label="關閉篩選" className="rounded-md p-1 text-[#667085] hover:bg-[#f2f4f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <label className="block text-sm font-medium text-[#344054]">
                  訂閱狀態
                  <select
                    data-testid="contacts-filter-status"
                    value={draftStatus}
                    onChange={(event) => setDraftStatus(event.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="mt-3 block text-sm font-medium text-[#344054]">
                  標籤
                  <select
                    data-testid="contacts-filter-tag"
                    value={draftTagId}
                    onChange={(event) => setDraftTagId(event.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
                  >
                    <option value="">全部標籤</option>
                    {tags.map((tag) => (
                      <option key={tag.id} value={tag.id}>
                        {tag.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftStatus("");
                      setDraftTagId("");
                      updateFilters("", "");
                      setIsFilterOpen(false);
                    }}
                    className="h-9 rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#344054] hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
                  >
                    清除
                  </button>
                  <button type="submit" className="h-9 rounded-md bg-[#006fe6] px-3 text-sm font-medium text-white hover:bg-[#0057b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2">
                    套用篩選
                  </button>
                </div>
              </form>
            ) : null}
          </div>
        </header>

        {q || status || tagId || message || error ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[#eef0f2] bg-[#f8fafc] px-5 py-2 text-sm">
            {q ? <ActiveChip label={`搜尋：${q}`} href={buildContactHref(pathname, { status, tag: tagId })} /> : null}
            {status ? <ActiveChip label={activeStatusLabel} href={buildContactHref(pathname, { q, tag: tagId })} /> : null}
            {activeTag ? <ActiveChip label={`標籤：${activeTag.name}`} href={buildContactHref(pathname, { q, status })} /> : null}
            {message ? (
              <span role="status" aria-live="polite" className="rounded-md bg-green-50 px-3 py-1 text-green-700">
                {message}
              </span>
            ) : null}
            {error ? (
              <span role="alert" className="rounded-md bg-red-50 px-3 py-1 text-red-700">
                {error}
              </span>
            ) : null}
          </div>
        ) : null}

        {selectedIds.length > 0 ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[#d7dbe0] bg-[#fff7ed] px-5 py-3 text-sm">
            <span className="font-medium text-[#111827]">已選取 {selectedIds.length} 位聯絡人</span>
            <select
              value={batchTagId}
              onChange={(event) => setBatchTagId(event.target.value)}
              className="h-9 rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
              aria-label="選擇批次加入的標籤"
            >
              {tags.length === 0 ? <option value="">尚未建立標籤</option> : null}
              {tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={batchAddTag}
              disabled={isPending || !batchTagId}
              title={batchActionDisabledReason || undefined}
              aria-describedby={batchActionDisabledReason ? "contacts-batch-disabled-reason" : undefined}
              data-testid="contacts-batch-add-tag"
              className="h-9 rounded-md bg-[#006fe6] px-3 text-sm font-medium text-white hover:bg-[#0057b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "處理中…" : "批次加標籤"}
            </button>
            <button
              type="button"
              onClick={batchRemoveTag}
              disabled={isPending || !batchTagId}
              title={batchActionDisabledReason || undefined}
              aria-describedby={batchActionDisabledReason ? "contacts-batch-disabled-reason" : undefined}
              data-testid="contacts-batch-remove-tag"
              className="h-9 rounded-md border border-[#d7dbe0] bg-white px-3 text-sm font-medium text-[#344054] hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              批次移除標籤
            </button>
            <button type="button" onClick={() => setSelectedIds([])} className="h-9 rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#344054] hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2">
              取消選取
            </button>
            {batchTagDisabledReason ? (
              <p id="contacts-batch-disabled-reason" data-testid="contacts-batch-disabled-reason" className="w-full text-xs text-[#b54708]">
                {batchTagDisabledReason}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="border-b border-[#eef0f2] bg-[#f8fafc] px-5 py-2 text-xs leading-5 text-[#667085] md:hidden" data-testid="contacts-table-scroll-hint">
          聯絡人欄位較多，手機版可左右滑動查看渠道、標籤、對話與最後互動。
        </div>

        <div className="min-h-0 flex-1 overflow-x-auto overflow-y-auto" data-testid="contacts-table-scroll-area">
          <table className="min-w-[920px] w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-[#d7dbe0] bg-[#f8fafc] text-[#667085]">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="選取全部聯絡人"
                    checked={allVisibleSelected}
                    onChange={toggleAllVisible}
                    className="h-4 w-4 rounded border-[#d7dbe0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
                  />
                </th>
                <th className="px-4 py-3">聯絡人</th>
                <th className="px-4 py-3">渠道</th>
                <th className="px-4 py-3">訂閱狀態</th>
                <th className="px-4 py-3">標籤</th>
                <th className="px-4 py-3">對話</th>
                <th className="px-4 py-3">最後互動</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef0f2] bg-white">
              {contacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-[#f8fafc]">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      aria-label={`選取 ${contact.displayName}`}
                      checked={selectedSet.has(contact.id)}
                      onChange={() => toggleContact(contact.id)}
                      className="h-4 w-4 rounded border-[#d7dbe0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <Link href={`/contacts/${contact.id}`} className="rounded-sm font-semibold text-[#111827] hover:text-[#006fe6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2">
                      {contact.displayName}
                    </Link>
                    <div className="mt-1 text-xs text-[#667085]">{contact.username ? `@${contact.username}` : contact.externalId}</div>
                  </td>
                  <td className="px-4 py-4 text-[#667085]">{contact.channelName}</td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-[#eef6ff] px-2 py-1 text-xs text-[#006fe6]">{contact.consentLabel}</span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {contact.tags.map((tag) => (
                        <span key={tag.id} className="rounded-full px-2 py-1 text-xs text-white" style={{ backgroundColor: tag.color }}>
                          {tag.name}
                        </span>
                      ))}
                      {contact.tags.length === 0 ? <span className="text-[#98a2b3]">-</span> : null}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-[#667085]">{contact.conversationsCount}</td>
                  <td className="px-4 py-4 text-[#667085]">{contact.lastInteractionLabel}</td>
                </tr>
              ))}
              {contacts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#667085]">
                    <div className="mx-auto flex max-w-2xl flex-col rounded-2xl border border-dashed border-[#d7dbe0] bg-[#f8fafc] px-6 py-8 text-left">
                      <div className="flex items-start gap-4">
                        <div className="mt-0.5 rounded-full bg-white p-2 text-[#006fe6] ring-1 ring-[#e4e7ec]">
                          <Search className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-semibold text-[#111827]">
                            {emptyState.heading}
                          </h3>
                          <p className="mt-2 max-w-xl text-sm leading-6 text-[#667085]">
                            {emptyState.description}
                          </p>
                          {hasActiveFilters ? (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {activeFilterLabels.map((label) => (
                                <span key={label} className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-medium text-[#344054] ring-1 ring-inset ring-[#d7dbe0]">
                                  {label}
                                </span>
                              ))}
                            </div>
                          ) : null}
                          <div className="mt-5 flex flex-wrap gap-2">
                            {!hasActiveFilters ? (
                              <button
                                type="button"
                                onClick={loadDemoContact}
                                disabled={demoLoading}
                                data-testid="contacts-empty-load-demo"
                                className="inline-flex h-9 items-center justify-center rounded-md bg-[#006fe6] px-3 text-sm font-medium text-white hover:bg-[#0057b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 disabled:cursor-wait disabled:bg-[#98a2b3]"
                              >
                                {demoLoading ? "載入中…" : "載入示範聯絡人"}
                              </button>
                            ) : null}
                            {emptyState.actions.map((action, index) =>
                              action.disabledReason ? (
                                <span key={action.testId} className="inline-flex max-w-full flex-col gap-1">
                                  <button
                                    type="button"
                                    disabled
                                    aria-disabled="true"
                                    aria-describedby={`${action.testId}-reason`}
                                    title={action.disabledReason}
                                    data-testid={action.testId}
                                    className="inline-flex h-9 cursor-not-allowed items-center justify-center rounded-md border border-dashed border-[#d7dbe0] bg-white px-3 text-sm text-[#98a2b3]"
                                  >
                                    {action.label}
                                  </button>
                                  <span id={`${action.testId}-reason`} className="max-w-xs text-left text-xs leading-5 text-[#b54708]">
                                    {action.disabledReason}
                                  </span>
                                </span>
                              ) : (
                                <Link
                                  key={action.testId}
                                  href={action.href || resetFiltersHref}
                                  data-testid={action.testId}
                                  className={`inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 ${
                                    index === 0 ? "bg-[#006fe6] text-white hover:bg-[#0057b8]" : "border border-[#d7dbe0] bg-white text-[#344054] hover:bg-[#f8fafc]"
                                  }`}
                                >
                                  {action.label}
                                </Link>
                              ),
                            )}
                            <Link href="/tags" className="inline-flex h-9 items-center justify-center rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#344054] hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2">
                              前往標籤管理
                            </Link>
                          </div>
                          {!hasActiveFilters ? (
                            <p className="mt-3 text-xs leading-5 text-[#98a2b3]">
                              CSV 匯入功能即將推出；目前可先透過示範聯絡人或 Instagram 同步確認聯絡人流程。
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      {isSegmentDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4" role="dialog" aria-modal="true" aria-labelledby="contacts-segment-title">
          <div className="w-full max-w-md rounded-lg border border-[#d7dbe0] bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="contacts-segment-title" className="text-base font-semibold text-[#111827]">
                  建立分眾
                </h2>
                <p className="mt-1 text-sm text-[#667085]">會保存目前的搜尋字、訂閱狀態、標籤與選定 IG 帳號篩選。</p>
              </div>
              <button
                type="button"
                onClick={() => setIsSegmentDialogOpen(false)}
                aria-label="關閉建立分眾"
                className="rounded-md p-1 text-[#667085] hover:bg-[#f2f4f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <label className="block text-sm font-medium text-[#344054]">
              分眾名稱
              <input
                value={segmentName}
                onChange={(event) => setSegmentName(event.target.value)}
                data-testid="contacts-segment-name"
                className="mt-1 h-10 w-full rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#111827] outline-none focus:border-[#006fe6] focus:ring-2 focus:ring-[#dbeafe]"
              />
            </label>
            <label className="mt-3 block text-sm font-medium text-[#344054]">
              描述
              <textarea
                value={segmentDescription}
                onChange={(event) => setSegmentDescription(event.target.value)}
                data-testid="contacts-segment-description"
                rows={3}
                className="mt-1 w-full rounded-md border border-[#d7dbe0] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#006fe6] focus:ring-2 focus:ring-[#dbeafe]"
              />
            </label>
            <div className="mt-4 space-y-2">
              <div className="rounded-md bg-[#f8fafc] px-3 py-2 text-xs text-[#667085]">
                條件：{q ? `搜尋「${q}」` : "不限搜尋"} / {statusOptions.find((option) => option.value === status)?.label || "全部狀態"} /{" "}
                {activeTag ? `標籤「${activeTag.name}」` : "不限標籤"}
              </div>
              <div className="rounded-md bg-[#eef6ff] px-3 py-2 text-xs text-[#0057b8]">
                這組條件目前會套用到 {filteredContactCount} 位聯絡人。
              </div>
            </div>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsSegmentDialogOpen(false)}
                className="h-9 rounded-md border border-[#d7dbe0] bg-white px-3 text-sm text-[#344054] hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
              >
                取消
              </button>
              <button
                type="button"
                onClick={createSegmentFromCurrentFilter}
                data-testid="contacts-confirm-create-segment"
                className="h-9 rounded-md bg-[#006fe6] px-3 text-sm font-medium text-white hover:bg-[#0057b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2"
              >
                建立
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ContactNavLink({
  icon,
  label,
  href,
  count,
  active = false,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
  count?: number;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left ${
        active ? "bg-[#d7d7d7] font-semibold text-[#111827]" : "text-[#4b5563] hover:bg-[#eceff3]"
      }`}
    >
      <span className="text-[#667085]">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {typeof count === "number" ? <span className="text-xs text-[#667085]">{count}</span> : null}
    </Link>
  );
}

function ActiveChip({ label, href }: { label: string; href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 rounded-full border border-[#d7dbe0] bg-white px-3 py-1 text-[#344054] hover:bg-[#f2f4f7]">
      <span className="max-w-[18rem] truncate">{label}</span>
      <X className="h-3.5 w-3.5" />
    </Link>
  );
}
