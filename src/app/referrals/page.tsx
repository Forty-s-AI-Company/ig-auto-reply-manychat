import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { ReferralLinkCopyButton } from "@/components/ReferralLinkCopyButton";
import { requireUser } from "@/lib/auth";
import { getReferralDashboard } from "@/lib/billing/referral-service";
import { formatTwd } from "@/lib/billing";
import { isSimpleRelease } from "@/lib/release-mode";
import { DISPLAY_TIME_ZONE } from "@/lib/time-zone";
import { Badge, PageIntro, StatCard } from "@/components/ui/admin";

function referralStatusLabel(status: string) {
  return (
    {
      pending: "等待完成啟用條件",
      activated: "已啟用試用獎勵",
      paid: "已完成付費轉換",
      invalid: "已標記無效",
    }[status] || "待確認"
  );
}

function formatReferralDate(date: Date) {
  return new Intl.DateTimeFormat("zh-TW", { timeZone: DISPLAY_TIME_ZONE, dateStyle: "medium" }).format(date);
}

export default async function ReferralsPage() {
  const user = await requireUser();
  const dashboard = await getReferralDashboard(user.id);
  const simpleRelease = await isSimpleRelease();

  return (
    <AdminShell title="推薦活動">
      <div className="space-y-5">
        <PageIntro description="分享推薦連結、追蹤註冊與啟用進度，並查看可折抵的方案費。" meta={<Badge tone="info">推薦折抵</Badge>} />

        <section className="ip-dashboard-card p-5" data-testid="referrals-hero-card">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">你的推薦碼</h2>
          <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">{dashboard.code}</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <p
              className="min-w-0 flex-1 break-all rounded-md border border-[var(--border-soft)] bg-[var(--ip-surface-muted)] px-3 py-2 text-sm font-medium text-[var(--teal-dark)]"
              data-testid="referrals-url"
            >
              {dashboard.referralUrl}
            </p>
            <ReferralLinkCopyButton referralUrl={dashboard.referralUrl} />
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">
            {simpleRelease
              ? "目前推薦活動以方案折抵為主：首筆有效付費會先進入待確認，超過 7 天退款觀察期才會轉成可用折抵金。"
              : "有效推薦會讓雙方各 +1 天試用；首筆有效付費會先進入待確認折抵金，超過 7 天退款觀察期後才可折抵後續方案費。"}
          </p>
        </section>

        <section className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">推薦成效概況</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
              先看這一輪推薦帶來的註冊、啟用與折抵進度，再往下看規則邊界與實際推薦紀錄。
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="追蹤註冊" value={dashboard.metrics.signupsTracked} description="已帶入推薦碼完成註冊的使用者。" />
            <StatCard label="完成啟用" value={dashboard.metrics.activatedCount} description="已完成 Email、IG 與自動化條件的推薦。" />
            <StatCard label="待確認折抵" value={formatTwd(dashboard.walletSummary.pendingCredits)} description="首筆付費後先進入 7 天退款觀察期。" />
            <StatCard label="可用折抵" value={formatTwd(dashboard.walletSummary.availableCredits)} description="可直接折抵後續方案費，單筆帳單最低可折到 0 元。" />
          </div>
        </section>

        <section className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
          <article className="ip-dashboard-card p-5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">推薦折抵制度 v1</h2>
            <div className="mt-4 grid gap-3 text-sm leading-6 text-[var(--text-secondary)]">
              <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--ip-surface-muted)] p-3">
                <p className="font-semibold text-[var(--text-primary)]">折抵怎麼生效</p>
                <p className="mt-1">推薦人完成第一筆有效付費後，折抵金會先進待確認；超過 7 天退款觀察期才會轉成可用。</p>
              </div>
              <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--ip-surface-muted)] p-3">
                <p className="font-semibold text-[var(--text-primary)]">折抵規則</p>
                <p className="mt-1">折抵只能用在方案費，單筆帳單最多折到 0 元；不可提現、不可轉讓，轉成可用後 30 天內要使用。</p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="font-semibold text-amber-900">退款與失效</p>
                <p className="mt-1 text-amber-900">退款觀察期內退款會直接取消待確認折抵；若後續有退款或人工判定異常，已用折抵會改以沖回或失效處理。</p>
              </div>
            </div>
          </article>

          <article className="ip-dashboard-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">折抵與追蹤邊界</h2>
              <span className="ip-badge ip-badge-warning">
                逐步開放
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
              目前不顯示假點擊數，也不把尚未開放的付款能力包裝成已可用功能。這個頁面只顯示已可驗證的註冊、啟用、待確認折抵與可用折抵。
            </p>
            <div className="mt-4 rounded-lg border border-[var(--border-soft)] bg-[var(--ip-surface-muted)] p-3 text-sm leading-6 text-[var(--text-secondary)]">
              <p>下一筆可用折抵時間：{dashboard.walletSummary.nextAvailableAt ? formatReferralDate(dashboard.walletSummary.nextAvailableAt) : "目前沒有待確認折抵"}</p>
              <p className="mt-1">下一筆到期時間：{dashboard.walletSummary.nextExpiryAt ? formatReferralDate(dashboard.walletSummary.nextExpiryAt) : "目前沒有可用折抵即將到期"}</p>
            </div>
            {!simpleRelease ? (
              <div className="mt-3 flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">快速前往</p>
                <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-2">
                  <Link
                    className="ip-btn ip-btn-secondary ip-btn-sm"
                    href="/wallet"
                    data-testid="referrals-open-wallet"
                  >
                    前往折抵金錢包
                  </Link>
                  <Link
                    className="ip-btn ip-btn-secondary ip-btn-sm"
                    href="/billing"
                    data-testid="referrals-open-billing"
                  >
                    查看方案與用量
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-md border border-[var(--border-soft)] bg-[var(--ip-surface-muted)] px-3 py-2 text-sm leading-6 text-[var(--text-secondary)]">
                折抵金錢包會在後續版本開放；目前先在推薦活動與方案頁顯示待確認、可用與到期規則。
              </div>
            )}
          </article>
        </section>

        <section className="ip-dashboard-card overflow-hidden" data-testid="referrals-records-card">
          <div className="border-b border-[var(--border-soft)] px-4 py-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">推薦紀錄</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
              這裡會顯示實際帶入推薦碼後的註冊名單、目前狀態與建立時間；不顯示無法驗證的假點擊或虛構轉換數字。
            </p>
          </div>
          {dashboard.attributions.length > 0 ? (
            <div className="hidden bg-[var(--ip-surface-muted)] px-4 py-3 text-xs font-semibold tracking-wide text-[var(--text-secondary)] md:grid md:grid-cols-4 md:gap-2">
              <span>名稱</span>
              <span>Email</span>
              <span>狀態</span>
              <span>建立時間</span>
            </div>
          ) : null}
          {dashboard.attributions.map((item) => (
            <div key={item.id} className="grid gap-3 border-b border-[var(--border-soft)] px-4 py-3 text-sm text-[var(--text-secondary)] md:grid-cols-4 md:gap-2">
              <div className="grid gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)] md:hidden">名稱</span>
                <span className="min-w-0 break-words font-medium text-[var(--text-primary)]">{item.referred.name}</span>
              </div>
              <div className="grid gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)] md:hidden">Email</span>
                <span className="min-w-0 break-all">{item.referred.email}</span>
              </div>
              <div className="grid gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)] md:hidden">狀態</span>
                <span className="ip-badge">
                  {referralStatusLabel(item.status)}
                </span>
              </div>
              <div className="grid gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)] md:hidden">建立時間</span>
                <span>{formatReferralDate(item.createdAt)}</span>
              </div>
            </div>
          ))}
          {dashboard.attributions.length === 0 ? (
            <div className="px-4 py-6 text-sm leading-6 text-[var(--text-secondary)]">
              <p className="font-semibold text-[var(--text-primary)]">尚無推薦紀錄。</p>
              <p className="mt-1">分享上方推薦連結後，成功註冊的名單會出現在這裡。</p>
              {!simpleRelease ? <p className="mt-1">若你想確認折抵何時可用，可以先到「方案與用量」查看待確認與可用金額。</p> : null}
              <div className="mt-4 grid w-full grid-cols-1 gap-3 sm:w-auto sm:grid-cols-2">
                {!simpleRelease ? (
                  <Link
                    href="/billing"
                    data-testid="referrals-empty-open-billing"
                    className="ip-btn ip-btn-secondary"
                  >
                    查看方案與用量
                  </Link>
                ) : null}
                {!simpleRelease ? (
                  <Link
                    href="/wallet"
                    data-testid="referrals-empty-open-wallet"
                    className="ip-btn ip-btn-secondary"
                  >
                    查看折抵金錢包
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </AdminShell>
  );
}
