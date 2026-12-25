import Link from "next/link";
import Image from "next/image";
import { Camera, Mail, ShieldCheck, UserRound } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { isAdminView } from "@/lib/admin-view";
import { requireUser } from "@/lib/auth";
import { SignupUnlockForm } from "@/components/SignupUnlockForm";
import { getDb } from "@/lib/db";
import { isPlatformAdmin } from "@/lib/platform-admin";
import { getCurrentWorkspaceId } from "@/lib/workspaces";
import { PageIntro } from "@/components/ui/admin";

export default async function ProfilePage() {
  const user = await requireUser();
  const adminView = await isAdminView();
  const workspaceId = await getCurrentWorkspaceId();
  const [teamRole, channels] = await Promise.all([
    getDb().workspaceUser.findFirst({
      where: { userId: user.id, workspaceId },
      select: { role: true },
    }),
    getDb().channel.findMany({
      where: { workspaceId, enabled: true },
      orderBy: [{ type: "asc" }, { name: "asc" }],
      select: { id: true, type: true, name: true },
    }),
  ]);

  return (
    <AdminShell title="我的個人檔案">
      <div className="space-y-5">
        <PageIntro description="查看登入身分、安全設定與已連結的平台帳號。" />
        <section className="ip-card p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[var(--ip-surface-hover)] text-lg font-semibold text-[var(--text-body)]">
              {user.avatarUrl ? (
                <Image src={user.avatarUrl} alt={user.name || user.email} width={64} height={64} className="h-full w-full object-cover" />
              ) : (
                (user.name || user.email).slice(0, 1).toUpperCase()
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">{user.name || "管理員"}</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{user.email}</p>
            </div>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <section className="ip-card p-5">
            <div className="mb-4 flex items-center gap-2">
              <UserRound className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[var(--text-primary)]">基本資料</h3>
            </div>
            <div className="space-y-4">
              <ProfileFact label="顯示名稱" value={user.name || "管理員"} />
              <ProfileFact label="電子郵件" value={user.email} />
              <ProfileFact label="角色" value={(teamRole?.role || user.role) === "admin" ? "管理員" : "客服人員"} />
              <ProfileFact label="介面語言" value="繁體中文" />
              <p className="rounded-md bg-[var(--ip-surface-muted)] px-3 py-2 text-sm text-[var(--text-secondary)]">目前介面語言：繁體中文</p>
            </div>
          </section>

          <aside className="space-y-5">
            <section className="ip-card p-5">
              <div className="mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[var(--text-primary)]">登入與安全</h3>
              </div>
              <p className="text-sm leading-6 text-[var(--text-secondary)]">
                目前支援 Email / 密碼登入與 Google 登入。
              </p>
              {adminView ? (
              <span className="ip-soon mt-4" tabIndex={0}>
              <button
                type="button"
                disabled
                aria-disabled="true"
                aria-describedby="profile-login-provider-disabled-reason"
                className="ip-btn ip-btn-secondary"
              >
                新增登入方式受控開通
              </button>
              <span id="profile-login-provider-disabled-reason" role="tooltip" className="ip-soon-tip ip-soon-tip-left">
                需先完成安全審查、帳號綁定規則與客服流程，暫時不開放操作。
              </span>
              </span>
              ) : null}
            </section>

            <section className="ip-card p-5">
              <div className="mb-4 flex items-center gap-2">
                <Mail className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[var(--text-primary)]">通知</h3>
              </div>
              <p className="text-sm leading-6 text-[var(--text-secondary)]">
                Inbox 新訊息、指派提醒、系統通知會集中在通知設定。現在先以頁面內提醒為主。
              </p>
              <Link
                href="/channels#notifications"
                className="ip-btn ip-btn-secondary mt-4"
              >
                前往通知設定
              </Link>
            </section>
          </aside>
        </div>

        {isPlatformAdmin(user) ? (
          <section className="ip-card p-5" data-testid="signup-unlock">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">解鎖註冊</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">推薦人填錯 5 次的人要隔天才能再試。在這裡輸入 Email，可以馬上再給 5 次機會。</p>
            <SignupUnlockForm />
          </section>
        ) : null}

        <section className="ip-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">已連結平台帳號</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">目前平台登入會集中顯示在這裡；新增帳號請從左上角或設定頁選擇平台後授權。</p>
            </div>
            <Link
              href="/channels/connect"
              className="ip-btn ip-btn-primary"
            >
              + 新增平台帳號
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[var(--border-soft)]">
            {channels.map((channel) => (
              <div key={channel.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                    <Camera className="h-4 w-4 text-pink-500" aria-hidden="true" />
                    {channel.name}
                  </p>
                  <p className="text-[var(--text-secondary)]">{channel.type === "instagram" ? "Instagram" : channel.type}</p>
                </div>
                <span className="ip-badge ip-badge-info">已連線</span>
              </div>
            ))}
            {channels.length === 0 ? (
              <div className="ip-empty">
                尚未連結平台帳號。請先新增 Instagram 帳號。
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

function ProfileFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[var(--ip-border)] bg-[var(--ip-surface-muted)] px-3 py-2.5">
      <p className="text-xs font-medium text-[var(--text-secondary)]">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-[var(--text-primary)]">{value}</p>
    </div>
  );
}
