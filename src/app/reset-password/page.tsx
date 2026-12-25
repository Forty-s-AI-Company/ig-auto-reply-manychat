import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/PasswordResetForms";

export const metadata: Metadata = { title: "設定新密碼 | InboxPilot", referrer: "no-referrer" };

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--ip-surface-muted)] px-4 text-[var(--text-primary)]">
      <ResetPasswordForm />
    </main>
  );
}
