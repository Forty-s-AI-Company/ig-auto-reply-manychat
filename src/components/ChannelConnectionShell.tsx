import Link from "next/link";
import type { ReactNode } from "react";
import { Camera, ChevronLeft } from "lucide-react";
import { InboxPilotLogo } from "@/components/InboxPilotLogo";

type ChannelConnectionShellProps = {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  visual: ReactNode;
  children: ReactNode;
};

export function ChannelConnectionShell({
  title,
  description,
  backHref,
  backLabel,
  visual,
  children,
}: ChannelConnectionShellProps) {
  return (
    <main className="manychat-shell min-h-screen text-[var(--text-primary)]">
      <div className="grid min-h-screen lg:grid-cols-[44%_56%]">
        <section className="relative flex flex-col gap-8 border-b border-[var(--ip-border)] bg-white px-6 py-8 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-[7vw]">
          <Link href="/dashboard" aria-label="InboxPilot 首頁">
            <InboxPilotLogo />
          </Link>

          <div className="flex flex-1 flex-col justify-center">
            <div className="mb-6">{visual}</div>
            <h1 className="max-w-[420px] text-2xl font-semibold text-[var(--text-primary)]">
              {title}
            </h1>
            <p className="mt-3 max-w-[430px] text-sm leading-6 text-[var(--text-secondary)]">{description}</p>
          </div>

          <Link href={backHref} className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[var(--teal-dark)] hover:text-[var(--primary-hover)]">
            <ChevronLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        </section>

        <section className="flex items-center justify-center px-6 py-8 lg:min-h-screen">
          <div className="w-full max-w-[520px]">{children}</div>
        </section>
      </div>
    </main>
  );
}

export function InstagramVisual() {
  return (
    <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--teal-dark)]" aria-hidden="true">
      <Camera className="h-7 w-7" />
    </span>
  );
}
