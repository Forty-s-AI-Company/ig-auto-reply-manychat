"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, PageIntro } from "@/components/ui/admin";

type Tag = { id: string; name: string };
type Channel = { id: string; name: string };
type Segment = {
  id: string;
  name: string;
  description?: string | null;
  filterJson: {
    q?: string | null;
    tagId?: string | null;
    consentStatus?: "opted_in" | "opted_out" | "unknown" | null;
    channelId?: string | null;
    lastInboundWithinDays?: number | null;
  };
  contactCount?: number;
};

type Draft = {
  id?: string;
  name: string;
  description: string;
  q: string;
  tagId: string;
  consentStatus: string;
  channelId: string;
  lastInboundWithinDays: string;
};

const emptyDraft: Draft = {
  name: "高互動名單",
  description: "最近互動且同意接收廣播的聯絡人",
  q: "",
  tagId: "",
  consentStatus: "opted_in",
  channelId: "",
  lastInboundWithinDays: "30",
};

function toDraft(segment: Segment): Draft {
  return {
    id: segment.id,
    name: segment.name,
    description: segment.description || "",
    q: segment.filterJson.q || "",
    tagId: segment.filterJson.tagId || "",
    consentStatus: segment.filterJson.consentStatus || "",
    channelId: segment.filterJson.channelId || "",
    lastInboundWithinDays: segment.filterJson.lastInboundWithinDays
      ? String(segment.filterJson.lastInboundWithinDays)
      : "",
  };
}

function toPayload(draft: Draft) {
  return {
    name: draft.name.trim(),
    description: draft.description.trim() || null,
    filterJson: {
      q: draft.q.trim() || null,
      tagId: draft.tagId || null,
      consentStatus: draft.consentStatus || null,
      channelId: draft.channelId || null,
      lastInboundWithinDays: draft.lastInboundWithinDays ? Number(draft.lastInboundWithinDays) : null,
    },
  };
}

export function SegmentsClient({
  initialSegments,
  tags,
  channels,
}: {
  initialSegments: Segment[];
  tags: Tag[];
  channels: Channel[];
}) {
  const [segments, setSegments] = useState(initialSegments);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [error, setError] = useState("");
  const [pendingDeleteSegment, setPendingDeleteSegment] = useState<Segment | null>(null);
  const [deleting, setDeleting] = useState(false);
  const isEditing = Boolean(draft.id);
  const canSave = Boolean(draft.name.trim());

  const totalContacts = useMemo(
    () => segments.reduce((sum, segment) => sum + (segment.contactCount || 0), 0),
    [segments],
  );

  async function reload() {
    const response = await fetch("/api/segments");
    if (response.ok) {
      setSegments(await response.json());
      return;
    }
    setError("重新載入分群失敗，請稍後再試。");
  }

  async function save() {
    setError("");
    const payload = toPayload(draft);
    if (!payload.name) {
      setError("請輸入分群名稱。");
      return;
    }

    const response = await fetch(draft.id ? `/api/segments/${draft.id}` : "/api/segments", {
      method: draft.id ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error || "儲存分群失敗。");
      return;
    }

    setDraft(emptyDraft);
    await reload();
  }

  function requestRemove(segment: Segment) {
    setError("");
    setPendingDeleteSegment(segment);
  }

  async function confirmRemove() {
    if (!pendingDeleteSegment) return;

    setError("");
    setDeleting(true);
    try {
      const response = await fetch(`/api/segments/${pendingDeleteSegment.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(typeof data.error === "string" ? data.error : "刪除分群失敗，請稍後再試。");
      }
      if (draft.id === pendingDeleteSegment.id) setDraft(emptyDraft);
      setPendingDeleteSegment(null);
      await reload();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "刪除分群失敗，請稍後再試。");
    } finally {
      setDeleting(false);
    }
  }

  function focusSegmentEditor() {
    document.getElementById("segments-editor-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
    const nameInput = document.querySelector<HTMLInputElement>('input[name="segment-name"]');
    nameInput?.focus();
  }

  return (
    <div className="space-y-5">
      <PageIntro
        description="用標籤、同意狀態、IG 帳號與最近互動時間建立可重複使用的受眾。"
        meta={<Badge>分群數：{segments.length}，目前命中：{totalContacts}</Badge>}
      />

      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-3">
          {segments.map((segment) => (
            <article key={segment.id} className="ip-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">{segment.name}</h2>
                  <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">{segment.description || "沒有描述"}</p>
                  <p className="mt-2 text-sm font-medium text-[var(--teal-dark)]">命中聯絡人：{segment.contactCount || 0}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDraft(toDraft(segment))}
                    className="ip-btn ip-btn-secondary"
                  >
                    編輯
                  </button>
                  <button
                    type="button"
                    onClick={() => requestRemove(segment)}
                    className="ip-btn ip-btn-danger-outline"
                  >
                    刪除
                  </button>
                </div>
              </div>
            </article>
          ))}
          {segments.length === 0 ? (
            <div
              data-testid="segments-empty-state"
              className="ip-empty"
            >
              <p className="text-base font-semibold text-[var(--text-primary)]">尚未建立分群。</p>
              <p className="mt-2">
                可以先從聯絡人常用條件開始，例如已訂閱、最近互動或指定標籤；建立後，之後的廣播與分析就能直接重用這組受眾。
              </p>
              {channels.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  目前還沒有已連接的 Instagram 帳號；若你想用帳號維度做分群，先到設定完成連線。
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={focusSegmentEditor}
                  data-testid="segments-empty-create-cta"
                  className="ip-btn ip-btn-primary"
                >
                  建立第一個分群
                </button>
                <Link
                  href="/contacts"
                  data-testid="segments-empty-open-contacts"
                  className="ip-btn ip-btn-secondary"
                >
                  前往聯絡人
                </Link>
                {channels.length === 0 ? (
                  <Link
                    href="/channels/connect"
                    data-testid="segments-empty-connect-instagram"
                    className="ip-btn ip-btn-secondary"
                  >
                    前往設定連接 IG
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <aside id="segments-editor-card" className="ip-card p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{isEditing ? "編輯分群" : "新增分群"}</h3>
            {isEditing ? (
              <button
                type="button"
                onClick={() => setDraft(emptyDraft)}
                className="text-sm font-medium text-[var(--teal-dark)] hover:text-[var(--deep-teal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              >
                取消
              </button>
            ) : null}
          </div>

          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--text-secondary)]">分群名稱</span>
              <input
                name="segment-name"
                autoComplete="off"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                className="w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--text-secondary)]">描述</span>
              <textarea
                name="segment-description"
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                className="w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--text-secondary)]">搜尋字</span>
              <input
                name="segment-search"
                autoComplete="off"
                value={draft.q}
                onChange={(event) => setDraft({ ...draft, q: event.target.value })}
                className="w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--text-secondary)]">標籤</span>
              <select
                name="segment-tag"
                value={draft.tagId}
                onChange={(event) => setDraft({ ...draft, tagId: event.target.value })}
                className="w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              >
                <option value="">不限標籤</option>
                {tags.map((tag) => (
                  <option key={tag.id} value={tag.id}>{tag.name}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--text-secondary)]">同意狀態</span>
              <select
                name="segment-consent-status"
                value={draft.consentStatus}
                onChange={(event) => setDraft({ ...draft, consentStatus: event.target.value })}
                className="w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              >
                <option value="">不限</option>
                <option value="opted_in">已同意</option>
                <option value="opted_out">已退訂</option>
                <option value="unknown">未知</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--text-secondary)]">IG 帳號</span>
              <select
                name="segment-channel"
                value={draft.channelId}
                onChange={(event) => setDraft({ ...draft, channelId: event.target.value })}
                className="w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              >
                <option value="">不限 IG 帳號</option>
                {channels.map((channel) => (
                  <option key={channel.id} value={channel.id}>{channel.name}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--text-secondary)]">最近互動天數</span>
              <input
                type="number"
                name="segment-last-inbound-days"
                inputMode="numeric"
                min="1"
                max="365"
                value={draft.lastInboundWithinDays}
                onChange={(event) => setDraft({ ...draft, lastInboundWithinDays: event.target.value })}
                className="w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
              />
            </label>
            <button
              type="button"
              onClick={save}
              disabled={!canSave}
              title={canSave ? undefined : "請先輸入分群名稱。"}
              aria-describedby={canSave ? undefined : "segment-save-disabled-reason"}
              data-testid="segments-save-button"
              className="ip-btn ip-btn-primary w-full"
            >
              {isEditing ? "更新分群" : "建立分群"}
            </button>
            {!canSave ? (
              <p id="segment-save-disabled-reason" className="text-xs leading-5 text-[var(--text-secondary)]">
                請先輸入分群名稱，才能儲存這組篩選條件。
              </p>
            ) : null}
          </div>
        </aside>
      </section>
      {pendingDeleteSegment ? (
        <SegmentDeleteDialog
          segment={pendingDeleteSegment}
          deleting={deleting}
          onCancel={() => setPendingDeleteSegment(null)}
          onConfirm={confirmRemove}
        />
      ) : null}
    </div>
  );
}

function SegmentDeleteDialog({
  segment,
  deleting,
  onCancel,
  onConfirm,
}: {
  segment: Segment;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="segment-delete-title"
        data-testid="segments-delete-dialog"
        className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-lg border border-[var(--ip-border)] bg-white shadow-xl"
      >
        <div className="border-b border-[var(--ip-border)] px-5 py-4">
          <p id="segment-delete-title" className="text-lg font-semibold text-[var(--text-primary)]">
            刪除分眾名單？
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            你即將刪除「{segment.name}」。這不會刪除聯絡人，但已使用這個分眾的廣播或分析條件可能需要重新選擇受眾。
          </p>
        </div>
        <div className="bg-red-50 px-5 py-3 text-sm leading-6 text-red-700">
          刪除前請確認沒有正在排程或準備中的廣播依賴這個分眾。
        </div>
        <div className="flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="ip-btn ip-btn-secondary"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            data-testid="segments-confirm-delete"
            className="ip-btn ip-btn-danger"
          >
            {deleting ? "刪除中…" : "確認刪除"}
          </button>
        </div>
      </div>
    </div>
  );
}
