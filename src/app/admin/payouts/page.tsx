import { AdminShell } from "@/components/AdminShell";
import { AdminPayoutDecisionButtons } from "@/components/AdminPayoutDecisionButtons";
import { requireUser } from "@/lib/auth";
import { formatTwd } from "@/lib/billing";
import { getDb } from "@/lib/db";
import { isPlatformAdmin } from "@/lib/platform-admin";
import { DISPLAY_TIME_ZONE } from "@/lib/time-zone";
import { EmptyState, PageIntro } from "@/components/ui/admin";

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: DISPLAY_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
}

function formatPayoutStatus(status: string) {
  const labels: Record<string, string> = {
    requested: "待審核",
    pending: "待審核",
    approved: "已核准待對帳",
    rejected: "已退回",
    batched: "已進入對帳批次",
    paid: "內部已結案",
    failed: "對帳異常",
    cancelled: "已取消",
  };

  return labels[status] ?? status;
}

function statusClass(status: string) {
  if (status === "paid" || status === "approved" || status === "batched") return "ip-badge-success";
  if (status === "failed" || status === "rejected" || status === "cancelled") return "ip-badge-danger";
  return "ip-badge-warning";
}

export default async function AdminPayoutsPage() {
  const user = await requireUser();
  if (!isPlatformAdmin(user)) {
    return (
      <AdminShell title="管理後台">
        <EmptyState>僅管理員可查看。</EmptyState>
      </AdminShell>
    );
  }

  const requests = await getDb().payoutRequest.findMany({
    orderBy: { requestedAt: "desc" },
    include: { affiliate: { select: { email: true, name: true } } },
  });

  return (
    <AdminShell title="分潤審核（內部）">
      <div className="space-y-5">
      <PageIntro
        description="這是內部保留的受控分潤審核面板，不屬於目前公開銷售主線。核准只代表進入內部對帳批次，不會自動匯款。"
        note={
          <p className="mt-2 text-xs leading-5 text-[var(--text-muted)] sm:hidden">
            表格可左右滑動查看 Email、金額、狀態與操作。
          </p>
        }
      />
      <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-900">
            目前公開產品只提供推薦折抵；這裡的核准 / 退回是營運審核紀錄，不會觸發銀行匯款、金流付款或現金提領。
      </p>
      <section className="ip-dashboard-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-[var(--border-soft)] bg-[var(--ip-surface-muted)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3 font-medium">申請人</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">金額</th>
                <th className="px-4 py-3 font-medium">狀態</th>
                <th className="px-4 py-3 font-medium">申請日</th>
                <th className="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {requests.map((request) => (
                <tr key={request.id} className="align-top">
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                    <span className="block max-w-40 break-words">{request.affiliate.name || "未命名夥伴"}</span>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    <span className="block max-w-56 break-all">{request.affiliate.email}</span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">{formatTwd(request.amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`ip-badge ${statusClass(request.status)}`}>
                      {formatPayoutStatus(request.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{formatDate(request.requestedAt)}</td>
                  <td className="px-4 py-3">
                    {request.status === "requested" ? (
                      <AdminPayoutDecisionButtons
                        payoutId={request.id}
                        affiliateLabel={request.affiliate.name || request.affiliate.email}
                        amountLabel={formatTwd(request.amount)}
                      />
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">已進入後續流程</span>
                    )}
                  </td>
                </tr>
              ))}
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[var(--text-secondary)]">
                    目前沒有待審核的分潤紀錄。
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
      </div>
    </AdminShell>
  );
}
