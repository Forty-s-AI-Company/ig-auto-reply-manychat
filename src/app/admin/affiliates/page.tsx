import { AdminShell } from "@/components/AdminShell";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { isPlatformAdmin } from "@/lib/platform-admin";
import { EmptyState, PageIntro } from "@/components/ui/admin";

function formatAffiliateStatus(status: string) {
  const labels: Record<string, string> = {
    pending: "待審核",
    approved: "已核准",
    rejected: "已退回",
    suspended: "已停權",
  };

  return labels[status] ?? status;
}

function formatAffiliateLevel(level: string) {
  const labels: Record<string, string> = {
    starter: "Starter",
    creator: "Creator",
    pro: "Pro",
    business: "Business",
  };

  return labels[level] ?? level;
}

function statusClass(status: string) {
  if (status === "approved") return "ip-badge-success";
  if (status === "rejected" || status === "suspended") return "ip-badge-danger";
  return "ip-badge-warning";
}

export default async function AdminAffiliatesPage() {
  const user = await requireUser();
  if (!isPlatformAdmin(user)) {
    return (
      <AdminShell title="管理後台">
        <EmptyState>僅管理員可查看。</EmptyState>
      </AdminShell>
    );
  }

  const affiliates = await getDb().affiliateProfile.findMany({
    orderBy: { updatedAt: "desc" },
    include: { user: { select: { email: true, name: true } } },
  });

  return (
    <AdminShell title="受控聯盟審核">
      <div className="space-y-5">
      <PageIntro description="管理創作者受控合作資格、等級與付款資料審核狀態。公開產品仍以推薦折抵為主，這裡只保留內部營運審核。" />
      <section className="ip-dashboard-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-[var(--border-soft)] bg-[var(--ip-surface-muted)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3 font-medium">名稱</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">狀態</th>
                <th className="px-4 py-3 font-medium">等級</th>
                <th className="px-4 py-3 font-medium">付款資料</th>
                <th className="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {affiliates.map((profile) => (
                <tr key={profile.id} className="align-top">
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)]">{profile.user.name || "未命名夥伴"}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{profile.user.email}</td>
                  <td className="px-4 py-3">
                    <span className={`ip-badge ${statusClass(profile.status)}`}>
                      {formatAffiliateStatus(profile.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{formatAffiliateLevel(profile.level)}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {profile.bankAccountLast4 ? `已送審（末四碼 ${profile.bankAccountLast4}）` : "尚未送審付款資料"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <form action={`/api/admin/affiliates/${profile.id}/approve`} method="post">
                        <button
                          type="submit"
                          className="ip-btn ip-btn-secondary ip-btn-sm"
                        >
                          核准
                        </button>
                      </form>
                      <form action={`/api/admin/affiliates/${profile.id}/reject`} method="post">
                        <button
                          type="submit"
                          className="ip-btn ip-btn-danger-outline ip-btn-sm"
                        >
                          退回
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {affiliates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[var(--text-secondary)]">
                    目前沒有受控聯盟申請。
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
