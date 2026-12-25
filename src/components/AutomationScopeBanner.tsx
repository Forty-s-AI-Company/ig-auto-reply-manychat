type AutomationScopeBannerProps = {
  badgeLabel: string;
  notice: string;
  selectedChannelName?: string | null;
  releaseNote?: string;
  testId?: string;
};

export function AutomationScopeBanner({
  badgeLabel,
  notice,
  selectedChannelName,
  releaseNote,
  testId,
}: AutomationScopeBannerProps) {
  return (
    <section
      className="ip-panel mb-5 px-4 py-3 text-sm leading-6 text-[var(--text-body)]"
      data-testid={testId}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="ip-badge ip-badge-info">{badgeLabel}</span>
        {releaseNote ? <span className="ip-badge ip-badge-info">{releaseNote}</span> : null}
      </div>
      <p className="mt-2 font-medium text-[var(--text-secondary)]">{notice}</p>
      {selectedChannelName ? <p className="mt-2 text-xs text-[var(--text-secondary)]">目前左側選擇：{selectedChannelName}</p> : null}
      <p className="mt-1 text-xs text-[var(--text-secondary)]">切換 IG 帳號只會影響看板與對話篩選，不會把這裡的流程資料切成另一份。</p>
    </section>
  );
}
