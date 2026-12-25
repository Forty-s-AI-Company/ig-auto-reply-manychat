import { LoginForm } from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

type LoginPageProps = {
  searchParams?: Promise<{ google_error?: string }>;
};

function formatGoogleLoginError(raw?: string) {
  if (!raw) return "";

  const normalized = raw.trim();
  if (!normalized) return "";

  const referrerErrors: Record<string, string> = {
    referrer_required: "這個 Google 帳號還沒有註冊。請先到「建立新帳號」填寫推薦人。",
    referrer_invalid: "推薦人不正確，帳號沒有建立。請回到「建立新帳號」重新填寫。",
    referrer_locked: "推薦人已失敗 5 次，請明天再試，或聯絡推薦人協助解鎖。",
  };
  if (referrerErrors[normalized]) return referrerErrors[normalized];

  const knownErrors: Record<string, string> = {
    invalid_state: "Google 登入失敗，狀態驗證無效。",
    email_not_verified: "Google 登入失敗，這個 Google 帳號的 Email 尚未驗證。",
    google_login_failed: "Google 登入失敗，請再試一次或改用 Email 登入。",
  };

  const message = knownErrors[normalized] || "Google 登入失敗，請再試一次或改用 Email 登入。";
  const detail = normalized.slice(0, 160);

  return `${message}（代碼：${detail}）`;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const params = searchParams ? await searchParams : {};
  const initialError = formatGoogleLoginError(params.google_error);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--ip-surface-muted)] px-4 text-[var(--text-primary)]">
      <LoginForm initialError={initialError} />
    </main>
  );
}
