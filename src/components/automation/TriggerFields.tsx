"use client";

import { ImageIcon, Plus, Trash2 } from "lucide-react";
import { MediaThumbnail, type InstagramMediaItem } from "@/components/automation/InstagramPostPicker";
import type { FollowGateSettings } from "@/lib/automation/follow-gate-config";
import { MAX_PUBLIC_REPLIES } from "@/lib/automation/human-pacing";

export const fieldClass =
  "w-full rounded-md border border-[var(--ip-border)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] disabled:bg-[var(--ip-surface-hover)]";

export const DELAY_HINT = "每次會隨機快或慢最多 1 秒；同時有多則留言時，會依序一則一則回覆。";

export function PublicRepliesField({ texts, onChange }: { texts: string[]; onChange: (texts: string[]) => void }) {
  const rows = texts.length ? texts : [""];
  return (
    <fieldset className="space-y-2" data-testid="public-replies">
      <legend className="text-sm font-medium text-[var(--text-body)]">公開回覆內容（{rows.length} 則）</legend>
      <p className="text-xs leading-5 text-[var(--text-secondary)]">每則留言會隨機挑一則回覆，不會連續用同一則。建議準備 3 則以上、語氣各不相同。</p>
      {rows.map((text, index) => (
        <div key={index} className="flex items-start gap-1">
          <textarea
            value={text}
            onChange={(event) => onChange(rows.map((row, rowIndex) => (rowIndex === index ? event.target.value : row)))}
            rows={2}
            aria-label={`公開回覆 ${index + 1}`}
            placeholder={`公開回覆 ${index + 1}`}
            data-testid={`public-reply-${index}`}
            className={fieldClass}
          />
          {rows.length > 1 ? (
            <button
              type="button"
              onClick={() => onChange(rows.filter((_, rowIndex) => rowIndex !== index))}
              aria-label={`刪除公開回覆 ${index + 1}`}
              className="rounded-md p-2 text-[var(--text-secondary)] hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ))}
      {rows.length < MAX_PUBLIC_REPLIES ? (
        <button type="button" onClick={() => onChange([...rows, ""])} data-testid="public-reply-add" className="ip-btn ip-btn-secondary ip-btn-sm">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          新增一則回覆
        </button>
      ) : null}
    </fieldset>
  );
}

export function FollowGateField({ values, onChange }: { values: FollowGateSettings; onChange: (values: Partial<FollowGateSettings>) => void }) {
  const texts = [
    { key: "followPublicReply", label: "還沒追蹤時的公開回覆", hint: "對方傳過訊息給你、而且還沒追蹤時使用。他追蹤後會自動收到私訊。" },
    { key: "followPrompt", label: "請他追蹤的私訊", hint: "對方第一次互動時使用。他點按鈕之後，系統才能查到有沒有追蹤。" },
    { key: "followButton", label: "私訊裡的按鈕文字", hint: "最多 20 個字。" },
    { key: "followReminder", label: "點了按鈕但還沒追蹤時的私訊", hint: "之後他一追蹤，就會自動收到內容。" },
  ] as const;
  return (
    <div className="space-y-3 rounded-md border border-[var(--ip-border)] p-3" data-testid="follow-gate">
      <label className="flex items-center gap-2 text-sm text-[var(--text-body)]">
        <input
          type="checkbox"
          checked={values.requireFollow}
          onChange={(event) => onChange({ requireFollow: event.target.checked })}
          data-testid="follow-gate-enabled"
        />
        留言的人要先追蹤，才傳私訊內容
      </label>
      {values.requireFollow
        ? texts.map(({ key, label, hint }) => (
            <label key={key} className="block text-sm">
              <span className="mb-1 block font-medium text-[var(--text-body)]">{label}</span>
              {key === "followButton" ? (
                <input value={values[key]} maxLength={20} onChange={(event) => onChange({ [key]: event.target.value })} data-testid={`follow-gate-${key}`} className={fieldClass} />
              ) : (
                <textarea value={values[key]} onChange={(event) => onChange({ [key]: event.target.value })} rows={2} data-testid={`follow-gate-${key}`} className={fieldClass} />
              )}
              {hint ? <span className="mt-1 block text-xs leading-5 text-[var(--text-secondary)]">{hint}</span> : null}
            </label>
          ))
        : null}
    </div>
  );
}

export function SelectedPostCard({
  item,
  selectedId,
  label,
  onOpen,
}: {
  item?: InstagramMediaItem;
  selectedId: string;
  label: string;
  onOpen: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-[var(--ip-border)] p-3" data-testid="selected-post">
      {item ? (
        <MediaThumbnail item={item} className="h-14 w-14 shrink-0 rounded" />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded bg-[var(--ip-surface-hover)]">
          <ImageIcon className="h-5 w-5 text-[var(--teal-dark)]" aria-hidden="true" />
        </span>
      )}
      <p className="line-clamp-2 min-w-0 flex-1 text-xs leading-5 text-[var(--text-secondary)]">
        {selectedId ? label || selectedId : "尚未選擇貼文"}
      </p>
      <button type="button" onClick={onOpen} data-testid="trigger-open-post-picker" className="ip-btn ip-btn-secondary ip-btn-sm shrink-0">
        {selectedId ? "更換" : "選擇貼文"}
      </button>
    </div>
  );
}
