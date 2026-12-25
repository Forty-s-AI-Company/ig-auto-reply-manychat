"use client";

import { useState } from "react";

export function SignupUnlockForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/admin/signup-unlock", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setMessage(response?.ok ? `已解鎖 ${email.trim()}，可以再試 5 次。` : data?.error || "解鎖失敗，請稍後再試。");
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="mt-3 flex flex-wrap items-end gap-3">
      <label className="min-w-0 flex-1 text-sm text-[var(--text-body)]">
        對方註冊用的 Email
        <input
          type="email"
          name="unlock-email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 w-full rounded-md border border-[var(--ip-border)] bg-white px-3 py-2 text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-soft)]"
        />
      </label>
      <button
        type="submit"
        disabled={saving}
        className="ip-btn ip-btn-primary"
      >
        {saving ? "解鎖中…" : "再給 5 次機會"}
      </button>
      {message ? (
        <p className="w-full text-sm text-[var(--text-body)]" role="status" data-testid="signup-unlock-message">
          {message}
        </p>
      ) : null}
    </form>
  );
}
