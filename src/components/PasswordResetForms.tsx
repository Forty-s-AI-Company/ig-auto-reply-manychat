"use client";

import Link from "next/link";
import { useState } from "react";

const cardClass = "w-full max-w-md space-y-4 rounded-lg border border-[#d7dbe0] bg-white p-6 shadow-sm";
const inputClass =
  "mt-1 w-full rounded-md border border-[#d7dbe0] bg-white px-3 py-2 text-[#111827] outline-none focus:border-[#006fe6] focus:ring-2 focus:ring-[#dbeafe]";
const buttonClass =
  "w-full rounded-md bg-[#006fe6] px-4 py-2 font-medium text-white hover:bg-[#0057b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006fe6] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#e5e7eb] disabled:text-[#667085]";
const linkClass = "text-[#006fe6] hover:text-[#0057b8]";

async function postJson(url: string, body: unknown) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return "";
    if (response.status === 429) return "嘗試次數過多，請稍後再試。";
    const data = await response.json().catch(() => ({}));
    return typeof data.error === "string" ? data.error : "操作失敗，請稍後再試。";
  } catch {
    return "無法連線到伺服器，請稍後再試。";
  }
}

function ErrorMessage({ children }: { children: string }) {
  return (
    <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
      {children}
    </p>
  );
}

function BackToLogin() {
  return (
    <p className="text-center text-sm text-[#667085]">
      <Link href="/login" className={linkClass}>
        返回登入
      </Link>
    </p>
  );
}

export function ForgotPasswordForm({ emailAvailable }: { emailAvailable: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("sending");
    const failure = await postJson("/api/auth/password-reset/request", { email: email.trim() });
    setError(failure);
    setStatus(failure ? "idle" : "sent");
  }

  return (
    <form onSubmit={submit} className={cardClass}>
      <h1 className="text-2xl font-semibold">忘記密碼</h1>
      {!emailAvailable ? (
        <div className="space-y-3 text-sm leading-6 text-[#667085]" data-testid="password-reset-unavailable">
          <p>目前還無法自動寄送重設密碼信。如果您的 Email 是 Google 帳號，可以直接用 Google 登入同一個帳號。</p>
          <p>
            <a href="/api/auth/google/start" className={linkClass}>
              使用 Google 登入
            </a>
            　或　
            <Link href="/contact" className={linkClass}>
              聯絡客服
            </Link>
          </p>
        </div>
      ) : status === "sent" ? (
        <p className="text-sm leading-6 text-[#344054]" role="status">
          如果這個 Email 有註冊帳號，您會在幾分鐘內收到重設連結，30 分鐘內有效。沒收到的話，請檢查垃圾郵件匣。
        </p>
      ) : (
        <>
          <p className="text-sm text-[#667085]">輸入註冊時使用的 Email，我們會寄一個設定新密碼的連結給您。</p>
          {error ? <ErrorMessage>{error}</ErrorMessage> : null}
          <label className="block text-sm">
            <span className="text-[#344054]">電子郵件</span>
            <input
              name="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              spellCheck={false}
              className={inputClass}
            />
          </label>
          <button type="submit" disabled={status === "sending"} className={buttonClass}>
            {status === "sending" ? "寄送中…" : "寄送重設連結"}
          </button>
        </>
      )}
      <BackToLogin />
    </form>
  );
}

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (!token) return setError("連結不完整，請從信件重新開啟，或重新申請。");
    if (password !== confirmation) return setError("兩次輸入的密碼不一致。");

    setError("");
    setStatus("saving");
    const failure = await postJson("/api/auth/password-reset/confirm", { token, password });
    setError(failure);
    setStatus(failure ? "idle" : "done");
    if (!failure) window.history.replaceState(null, "", window.location.pathname);
  }

  return (
    <form onSubmit={submit} className={cardClass}>
      <h1 className="text-2xl font-semibold">設定新密碼</h1>
      {status === "done" ? (
        <p className="text-sm text-[#344054]" role="status">
          密碼已更新，請用新密碼登入。
        </p>
      ) : (
        <>
          {error ? <ErrorMessage>{error}</ErrorMessage> : null}
          <label className="block text-sm">
            <span className="text-[#344054]">新密碼（至少 8 個字元）</span>
            <input
              name="new-password"
              type="password"
              required
              minLength={8}
              maxLength={200}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            <span className="text-[#344054]">再輸入一次新密碼</span>
            <input
              name="confirm-password"
              type="password"
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="new-password"
              className={inputClass}
            />
          </label>
          <button type="submit" disabled={status === "saving"} className={buttonClass}>
            {status === "saving" ? "儲存中…" : "儲存新密碼"}
          </button>
          <p className="text-center text-sm">
            <Link href="/forgot-password" className={linkClass}>
              重新申請連結
            </Link>
          </p>
        </>
      )}
      <BackToLogin />
    </form>
  );
}
