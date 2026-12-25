import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/PasswordResetForms";
import { isSystemEmailConfigured } from "@/lib/channels/email";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "忘記密碼 | InboxPilot" };

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--ip-surface-muted)] px-4 text-[var(--text-primary)]">
      <ForgotPasswordForm emailAvailable={isSystemEmailConfigured()} />
    </main>
  );
}
