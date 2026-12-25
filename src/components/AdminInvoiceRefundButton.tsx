"use client";

import { useState } from "react";

export function AdminInvoiceRefundButton({ invoiceId, disabled }: { invoiceId: string; disabled?: boolean }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitRefund() {
    if (disabled || isSubmitting) return;

    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(`/api/admin/invoices/${invoiceId}/refund`, {
        method: "POST",
        headers: { "content-type": "application/json" },
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(typeof payload.error === "string" ? payload.error : "退款折抵沖回失敗，請稍後再試。");
        return;
      }

      setMessage("已標記退款，推薦折抵已依規則取消或沖回。");
      setIsConfirmOpen(false);
      window.location.reload();
    } catch {
      setError("無法連線到退款沖回服務，請稍後再試。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={disabled || isSubmitting}
        onClick={() => setIsConfirmOpen(true)}
        className="ip-btn ip-btn-danger-outline ip-btn-sm"
      >
        {isSubmitting ? "處理中…" : "標記退款"}
      </button>
      {message ? <p className="text-xs text-green-700" role="status">{message}</p> : null}
      {error ? <p className="text-xs text-red-700" role="alert">{error}</p> : null}
      {isConfirmOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`refund-invoice-title-${invoiceId}`}
            data-testid="admin-invoice-refund-dialog"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-lg border border-red-200 bg-white p-5 shadow-xl"
          >
            <h2 id={`refund-invoice-title-${invoiceId}`} className="text-base font-semibold text-[var(--text-primary)]">
              確認標記退款？
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-body)]">
              這會把帳單標記為已退款，並執行推薦折抵取消 / 沖回。此動作只處理 InboxPilot 內部狀態，不會自動向 PayUNI 發起退款，也不會退回使用者信用卡款項。
            </p>
            <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              請先確認 PayUNI 後台退款或人工退款流程已完成，再執行這個內部沖回動作。
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                disabled={isSubmitting}
                className="ip-btn ip-btn-secondary"
              >
                取消
              </button>
              <button
                type="button"
                onClick={submitRefund}
                disabled={isSubmitting}
                data-testid="admin-invoice-refund-confirm"
                className="ip-btn ip-btn-danger"
              >
                {isSubmitting ? "處理中…" : "確認標記退款"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
