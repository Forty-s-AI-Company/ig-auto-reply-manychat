import type { ReactNode } from "react";

export type AdminTone = "neutral" | "info" | "success" | "warning" | "danger";

const badgeTone: Record<AdminTone, string> = {
  neutral: "",
  info: "ip-badge-info",
  success: "ip-badge-success",
  warning: "ip-badge-warning",
  danger: "ip-badge-danger",
};

export function Badge({ tone = "neutral", children }: { tone?: AdminTone; children: ReactNode }) {
  return <span className={`ip-badge ${badgeTone[tone]}`}>{children}</span>;
}

/**
 * Opening row of every admin page: what the page is for on the left, its actions on the right.
 * The page name is already the h1 in the top bar, so it is not repeated here.
 */
export function PageIntro({
  description,
  meta,
  actions,
  note,
}: {
  description: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3" data-testid="page-intro">
      <div className="min-w-0 max-w-3xl flex-1 basis-72">
        <p className="text-sm leading-6 text-[var(--text-secondary)]">{description}</p>
        {meta ? <div className="mt-2 flex flex-wrap gap-2">{meta}</div> : null}
      </div>
      {actions || note ? (
        <div className="flex max-w-full flex-col gap-2 sm:items-end">
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
          {note}
        </div>
      ) : null}
    </div>
  );
}

export function SectionHeading({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
        {description ? <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  description,
  icon,
}: {
  label: ReactNode;
  value: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="ip-card p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-[var(--text-secondary)]">{label}</p>
        {icon ? (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--teal-dark)]">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{value}</p>
      {description ? <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">{description}</p> : null}
    </div>
  );
}

export function EmptyState({ title, children, actions }: { title?: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="ip-empty">
      {title ? <p className="font-semibold text-[var(--text-primary)]">{title}</p> : null}
      {children ? <div className={title ? "mt-1" : undefined}>{children}</div> : null}
      {actions ? <div className="mt-4 flex flex-wrap justify-center gap-2">{actions}</div> : null}
    </div>
  );
}
