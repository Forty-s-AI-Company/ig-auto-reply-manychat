"use client";

import { useState } from "react";

type Decision = "approve" | "reject";

type AdminPayoutDecisionButtonsProps = {
  payoutId: string;
  affiliateLabel: string;
  amountLabel: string;
};

const decisionCopy: Record<
  Decision,
  {
    buttonLabel: string;
    confirmLabel: string;
    title: string;
    description: string;
    warning: string;
    endpoint: (payoutId: string) => string;
    buttonClassName: string;
    confirmClassName: string;
  }
> = {
  approve: {
    buttonLabel: "核准進入對帳",
    confirmLabel: "確認核准",
    title: "確認核准進入對帳？",
    description:
      "這會把此分潤申請標記為已核准，並交給內部對帳批次處理。此動作不會自動匯款，也不會觸發 PayUNI 付款。",
    warning: "請先確認申請人、金額與受控聯盟資格都已人工核對完成。",
    endpoint: (payoutId) => `/api/admin/payouts/${payoutId}/approve`,
    buttonClassName:
      "bg-[var(--primary)] text-[var(--ip-on-primary)] hover:bg-[var(--primary-hover)] focus-visible:ring-[var(--primary)]",
    confirmClassName:
      "border-[var(--primary)] bg-[var(--primary)] text-[var(--ip-on-primary)] hover:bg-[var(--primary-hover)] focus-visible:ring-[var(--primary)]",
  },
  reject: {
    buttonLabel: "退回申請",
    confirmLabel: "確認退回",
    title: "確認退回分潤申請？",
    description:
      "這會把此分潤申請標記為已退回，只更新 InboxPilot 內部申請狀態，不會執行金流、匯款或提款動作。",
    warning: "退回前請確認原因已記錄在客服或營運備註中，避免後續對帳不清楚。",
    endpoint: (payoutId) => `/api/admin/payouts/${payoutId}/reject`,
    buttonClassName:
      "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus-visible:ring-red-300",
    confirmClassName:
      "border-red-700 bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-300",
  },
};

export function AdminPayoutDecisionButtons({ payoutId, affiliateLabel, amountLabel }: AdminPayoutDecisionButtonsProps) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const copy = decision ? decisionCopy[decision] : null;

  async function submitDecision() {
    if (!decision || isSubmitting) return;

    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(decisionCopy[decision].endpoint(payoutId), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: decision === "reject" ? JSON.stringify({ reason: "rejected_by_admin" }) : undefined,
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(typeof payload.error === "string" ? payload.error : "分潤審核狀態更新失敗，請稍後再試。");
        return;
      }

      setMessage(decision === "approve" ? "已核准進入內部對帳。" : "已退回此分潤申請。");
      setDecision(null);
      window.location.reload();
    } catch {
      setError("無法連線到分潤審核服務，請稍後再試。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(decisionCopy) as Decision[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setDecision(key);
              setError(null);
              setMessage(null);
            }}
            disabled={isSubmitting}
            className={`ip-btn ip-btn-sm ${decisionCopy[key].buttonClassName}`}
          >
            {decisionCopy[key].buttonLabel}
          </button>
        ))}
      </div>
      {message ? (
        <p className="text-xs text-green-700" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {copy ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`payout-decision-title-${payoutId}`}
            data-testid="admin-payout-decision-dialog"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-lg border border-[var(--ip-border)] bg-white p-5 shadow-xl"
          >
            <h2 id={`payout-decision-title-${payoutId}`} className="text-base font-semibold text-[var(--text-primary)]">
              {copy.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-body)]">{copy.description}</p>
            <dl className="mt-4 grid gap-2 rounded-md border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] px-3 py-2 text-xs text-[var(--text-body)]">
              <div className="flex justify-between gap-3">
                <dt className="font-medium text-[var(--text-body)]">申請人</dt>
                <dd className="min-w-0 break-words text-right">{affiliateLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-medium text-[var(--text-body)]">金額</dt>
                <dd className="font-semibold text-[var(--text-primary)]">{amountLabel}</dd>
              </div>
            </dl>
            <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              {copy.warning}
            </div>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDecision(null)}
                disabled={isSubmitting}
                className="ip-btn ip-btn-secondary"
              >
                取消
              </button>
              <button
                type="button"
                onClick={submitDecision}
                disabled={isSubmitting}
                data-testid="admin-payout-decision-confirm"
                className={`ip-btn ${copy.confirmClassName}`}
              >
                {isSubmitting ? "處理中…" : copy.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
