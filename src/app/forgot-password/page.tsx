import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/PasswordResetForms";
import { isSystemEmailConfigured } from "@/lib/channels/email";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "忘記密碼 | InboxPilot" };

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f7] px-4 text-[#111827]">
      <ForgotPasswordForm emailAvailable={isSystemEmailConfigured()} />
    </main>
  );
}
