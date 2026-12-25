import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/PasswordResetForms";

export const metadata: Metadata = { title: "設定新密碼 | InboxPilot", referrer: "no-referrer" };

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f7] px-4 text-[#111827]">
      <ResetPasswordForm />
    </main>
  );
}
