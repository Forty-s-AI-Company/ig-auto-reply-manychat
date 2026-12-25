import Link from "next/link";
import { Bot, ChevronLeft, FlaskConical, Link2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { isAdminView } from "@/lib/admin-view";
import { requireUser } from "@/lib/auth";
import { getChannelConnectOptionState } from "@/lib/channels/channel-connect-visibility";
import type { ChannelConnectOptionId } from "@/lib/channels/channel-connect-visibility";
import { getInboxPilotDeploymentEnv } from "@/lib/deployment-env";
import { isSimpleRelease } from "@/lib/release-mode";
import { PageIntro } from "@/components/ui/admin";

const channels: Array<{
  id: ChannelConnectOptionId;
  name: string;
  description: string;
  href: string;
  icon: string;
}> = [
  {
    id: "instagram",
    name: "Instagram",
    description: "正式站先只開放 Instagram 連線，收件匣、聯絡人、自動化都會以 IG 為主。",
    href: "/channels/connect/social",
    icon: "social",
  },
  {
    id: "telegram-bot",
    name: "Telegram Bot",
    description: "Telegram 屬於後續受控通路；正式開放前不會打開 token 授權或儲存流程。",
    href: "/channels/connect/social",
    icon: "tg",
  },
  {
    id: "mock",
    name: "Mock OAuth Provider",
    description: "本機測試用 provider，完整走 popup、callback、postMessage 流程。",
    href: "/channels/connect/social",
    icon: "mock",
  },
  {
    id: "tiktok",
    name: "TikTok",
    description: "TikTok 尚未納入本次付費版可用範圍，需完成官方 API、權限與客服流程後才會開放。",
    href: "/channels/connect/tiktok",
    icon: "tt",
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    description: "WhatsApp Business 尚未納入本次付費版可用範圍，正式開放前不會啟動授權流程。",
    href: "/channels/connect/whatsapp",
    icon: "wa",
  },
];

export default async function ChannelConnectionPage() {
  await requireUser();
  const adminView = await isAdminView();
  const simpleRelease = await isSimpleRelease();
  const deploymentEnv = getInboxPilotDeploymentEnv();
  const visibleChannels = channels
    .map((channel) => ({
      ...channel,
      uiState: getChannelConnectOptionState(channel.id, {
        simpleRelease,
        deploymentEnv,
      }),
    }))
    .filter((channel) => channel.uiState.visible);
  const connectableChannels = visibleChannels.filter((channel) => channel.uiState.enabled);
  const disabledChannels = adminView ? visibleChannels.filter((channel) => !channel.uiState.enabled) : [];

  return (
    <AdminShell title="連接平台帳號">
      <div className="space-y-5">
        <PageIntro
          description="先選擇平台，再進入對應的 OAuth popup 或 token 授權流程。成功後會回到社群帳號頁面顯示已連接狀態。"
          actions={
            <Link href="/channels" className="ip-btn ip-btn-secondary">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              返回設定
            </Link>
          }
        />
        <section className="space-y-3">
          <SectionHeading title="目前可連線" description="這些入口會直接打開授權流程，完成後會回到社群帳號頁。" />
          <div className="grid gap-4 md:grid-cols-2">
            {connectableChannels.map((channel) => (
              <Link
                key={channel.name}
                href={channel.href}
                className="ip-card flex flex-col items-start gap-4 p-5 transition hover:border-[var(--primary)] sm:flex-row"
              >
                <ChannelIcon type={channel.icon} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-[var(--text-primary)]">{channel.name}</h2>
                    <ConnectionStateBadge tone="success">{channel.uiState.statusLabel || "可連線"}</ConnectionStateBadge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{channel.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {disabledChannels.length > 0 ? (
          <section className="space-y-3">
            <SectionHeading
              title="規劃中與受控開通"
              description="這些平台保留成清楚的受控開通入口，但不會打開授權流程，避免看起來像壞掉的按鈕。"
            />
            <div className="grid gap-4 md:grid-cols-2">
              {disabledChannels.map((channel) => {
                const disabledReasonId = `channels-connect-${channel.id}-disabled-reason`;

                return (
                  <div key={channel.name} className="ip-card flex flex-col items-start gap-4 p-5 sm:flex-row">
                    <ChannelIcon type={channel.icon} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-[var(--text-primary)]">{channel.name}</h2>
                        <ConnectionStateBadge tone="warning">{channel.uiState.statusLabel || "暫停中"}</ConnectionStateBadge>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{channel.description}</p>
                      <span className="ip-soon mt-4" tabIndex={0}>
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        aria-describedby={channel.uiState.disabledReason ? disabledReasonId : undefined}
                        data-testid={`channels-connect-${channel.id}-disabled`}
                        className="ip-btn ip-btn-secondary"
                      >
                        {channel.id === "mock" ? "僅限本機 / QA 使用" : channel.uiState.statusLabel || "受控開通"}
                      </button>
                      {channel.uiState.disabledReason ? (
                        <span id={disabledReasonId} role="tooltip" className="ip-soon-tip ip-soon-tip-left">
                          {channel.uiState.disabledReason}
                        </span>
                      ) : null}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>
    </AdminShell>
  );
}

const channelIconMap = {
  social: { icon: Link2, background: "#0f766e" },
  tg: { icon: Bot, background: "#26A5E4" },
  mock: { icon: FlaskConical, background: "#7c3aed" },
  tt: { icon: Link2, background: "#000000" },
  wa: { icon: Link2, background: "#25D366" },
};

function ChannelIcon({ type }: { type: string }) {
  const item = channelIconMap[type as keyof typeof channelIconMap] ?? channelIconMap.social;
  const Icon = item.icon;

  return (
    <span
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
      style={{ backgroundColor: item.background }}
      aria-hidden="true"
    >
      <Icon className="h-6 w-6 text-white" />
    </span>
  );
}

function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="">
      <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
      <p className="text-sm leading-6 text-[var(--text-secondary)]">{description}</p>
    </div>
  );
}

function ConnectionStateBadge({
  tone,
  children,
}: {
  tone: "success" | "warning";
  children: string;
}) {
  const toneClasses =
    tone === "success" ? "ip-badge-success" : "ip-badge-warning";

  return <span className={`ip-badge ${toneClasses}`}>{children}</span>;
}
