"use client";

import { Bot, CheckCircle2, MessageCircle, Play, Save, Send, Square } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Badge, PageIntro } from "@/components/ui/admin";

type AutomationStep = {
  id?: string;
  order: number;
  type: "send_message" | "add_tag" | "remove_tag" | "wait" | "condition" | "ai_reply" | "set_field";
  configJson: Record<string, unknown>;
};

type AutomationItem = {
  id: string;
  name: string;
  enabled: boolean;
  triggerType: "keyword" | "new_contact" | "manual" | "webhook";
  triggerConfigJson: Record<string, unknown>;
  steps: AutomationStep[];
};

const defaultMessage =
  "嗨，謝謝你的訊息！我們已經收到，會盡快回覆你。如果你想先了解服務內容，可以直接告訴我你最想解決的問題。";

function getMessage(item?: AutomationItem | null) {
  const messageStep = item?.steps.find((step) => step.type === "send_message");
  return String(messageStep?.configJson.text || defaultMessage);
}

function toPayload(message: string, enabled: boolean) {
  return {
    name: "Instagram Default Reply",
    enabled,
    triggerType: "webhook",
    triggerConfigJson: {
      event: "instagram_default_reply",
      templateType: "instagram_default_reply",
    },
    steps: [
      {
        order: 1,
        type: "send_message",
        configJson: { text: message },
      },
    ],
  };
}

export function InstagramDefaultReplyClient({
  initialAutomation,
  instagramAccountName,
  banner,
}: {
  initialAutomation?: AutomationItem | null;
  instagramAccountName?: string | null;
  banner?: ReactNode;
}) {
  const [automation, setAutomation] = useState(initialAutomation || null);
  const [message, setMessage] = useState(getMessage(initialAutomation));
  const [enabled, setEnabled] = useState(initialAutomation?.enabled ?? false);
  const [activeTab, setActiveTab] = useState<"preview" | "test">("preview");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [testCode] = useState("326");
  const noticeTone = notice.includes("失敗") ? "error" : "success";
  const isDirty = message !== getMessage(automation) || enabled !== (automation?.enabled ?? false);
  const status = enabled ? "啟用中" : "已停止";

  async function save() {
    setSaving(true);
    setNotice("");
    try {
      const endpoint = automation?.id ? `/api/automations/${automation.id}` : "/api/automations";
      const response = await fetch(endpoint, {
        method: automation?.id ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(toPayload(message, enabled)),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "儲存失敗。");
      setAutomation(data);
      setNotice("已儲存預設回覆。");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "儲存失敗。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageIntro
        description="當 IG 用戶的訊息沒有命中其他關鍵字流程時，就會走這個預設回覆。"
        meta={
          <>
            <Badge tone={enabled ? "success" : "neutral"}>{status}</Badge>
            <Badge tone={isDirty ? "warning" : "neutral"}>{isDirty ? "尚未儲存" : "已儲存"}</Badge>
          </>
        }
        actions={
          <>
          <button
            type="button"
            onClick={() => setEnabled((value) => !value)}
            className="ip-btn ip-btn-secondary"
          >
            {enabled ? <Square className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {enabled ? "停止" : "啟用"}
          </button>
          <button
            type="button"
            disabled={saving || !isDirty}
            onClick={save}
            className="ip-btn ip-btn-primary"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? "儲存中…" : "儲存"}
          </button>
          </>
        }
      />
      {banner}

      {notice ? (
        <p
          className={`rounded-md border px-3 py-2 text-sm ${
            noticeTone === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
          role={noticeTone === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {notice}
        </p>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="ip-card p-5">
          <div className="rounded-lg border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--primary-soft)] text-[var(--teal-dark)]">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-[var(--text-primary)]">觸發條件</p>
                <p className="text-sm text-[var(--text-secondary)]">Instagram 訊息沒有命中其他自動化</p>
              </div>
            </div>
          </div>

          <div className="mx-8 h-8 w-px bg-[var(--ip-border-strong)]" />

          <div className="rounded-lg border border-[#b6eef2] bg-[var(--ip-surface-muted)] p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-[var(--teal-dark)] shadow-sm">
                <Send className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-[var(--text-primary)]">傳送訊息</p>
                <p className="text-sm text-[var(--text-secondary)]">預設回覆內容</p>
              </div>
            </div>
            <label htmlFor="instagram-default-reply-message" className="sr-only">
              預設回覆內容
            </label>
            <textarea
              id="instagram-default-reply-message"
              name="instagram-default-reply-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={8}
              className="w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-sm leading-6 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
            />
            <p className="mt-2 text-xs leading-5 text-[var(--text-secondary)]">
              建議保持簡短，並引導用戶回覆一個明確選項。太長的自動回覆通常會讓轉換率悄悄睡著。
            </p>
          </div>

          <div className="mt-5 rounded-lg border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-4">
            <div className="flex items-center gap-3">
              <Bot className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
              <div>
                <p className="font-medium text-[var(--text-primary)]">下一步</p>
                <p className="text-sm text-[var(--text-secondary)]">之後可以接 AI FAQ、加標籤、或轉人工處理。</p>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="ip-card p-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                aria-pressed={activeTab === "preview"}
                className={`rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
                  activeTab === "preview" ? "bg-[var(--primary-soft)] text-[var(--deep-teal)]" : "bg-[var(--ip-surface-muted)] text-[var(--text-secondary)] hover:bg-[var(--ip-surface-hover)]"
                }`}
              >
                預覽
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("test")}
                aria-pressed={activeTab === "test"}
                className={`rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
                  activeTab === "test" ? "bg-[var(--primary-soft)] text-[var(--deep-teal)]" : "bg-[var(--ip-surface-muted)] text-[var(--text-secondary)] hover:bg-[var(--ip-surface-hover)]"
                }`}
              >
                測試
              </button>
            </div>
          </div>

          {activeTab === "preview" ? (
            <div className="ip-card p-4">
              <div className="mb-4 text-center">
                <p className="text-sm font-medium text-[var(--text-primary)]">{instagramAccountName || "你的 IG 帳號"}</p>
                <p className="text-xs text-[var(--text-secondary)]">商業聊天</p>
              </div>
              <div className="space-y-3 rounded-lg border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-3">
                <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-[var(--deep-teal)] px-3 py-2 text-sm text-white">
                  想了解課程
                </div>
                <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-[var(--ip-border)] bg-white px-3 py-2 text-sm leading-6 text-[var(--text-primary)]">
                  {message}
                </div>
              </div>
            </div>
          ) : (
            <div className="ip-card p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                <CheckCircle2 className="h-4 w-4 text-green-600" aria-hidden="true" />
                測試預設回覆
              </div>
              <ol className="mt-4 space-y-3 text-sm text-[var(--text-body)]">
                <li className="rounded-md border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-3">
                  1. 用測試 IG 帳號私訊 {instagramAccountName || "你的 IG 帳號"}。
                </li>
                <li className="rounded-md border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-3">
                  2. 傳送測試碼：<span className="font-semibold text-[var(--teal-dark)]">{testCode}</span>
                </li>
                <li className="rounded-md border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] p-3">
                  3. 回收件匣檢查對話與自動回覆是否成立。
                </li>
              </ol>
              <p className="mt-4 text-xs leading-5 text-[var(--text-secondary)]">
                目前這裡先提供本機測試流程。若要做到 QR code 即時測試，需要接上 Meta / Instagram 實際 API。
              </p>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}
