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
      <label className="min-w-0 flex-1 text-sm text-[#344054]">
        對方註冊用的 Email
        <input
          type="email"
          name="unlock-email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 w-full rounded-md border border-[#d7dbe0] bg-white px-3 py-2 text-[#111827] outline-none focus:border-[#006fe6] focus:ring-2 focus:ring-[#dbeafe]"
        />
      </label>
      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-[#006fe6] px-4 py-2 text-sm font-medium text-white hover:bg-[#0057b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#e5e7eb] disabled:text-[#667085]"
      >
        {saving ? "解鎖中…" : "再給 5 次機會"}
      </button>
      {message ? (
        <p className="w-full text-sm text-[#344054]" role="status" data-testid="signup-unlock-message">
          {message}
        </p>
      ) : null}
    </form>
  );
}
