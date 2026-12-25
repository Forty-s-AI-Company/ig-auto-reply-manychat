import { redirect } from "next/navigation";
import { SignupForm } from "@/components/SignupForm";
import { getCurrentUser } from "@/lib/auth";
import { isReferrerRequired } from "@/lib/signup-referrer";

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--ip-surface-muted)] px-4 text-[var(--text-primary)]">
      <SignupForm referrerRequired={isReferrerRequired()} />
    </main>
  );
}
