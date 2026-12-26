"use client";

import { Check, Loader2, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { DELAY_HINT, fieldClass, FollowGateField, PublicRepliesField, SelectedPostCard } from "@/components/automation/TriggerFields";
import type { InstagramMediaItem } from "@/components/automation/InstagramPostPicker";
import type { FollowGateSettings } from "@/lib/automation/follow-gate-config";
import { canOpenGuideStep, guideFinished, guideStepProblem, guideSteps, type GuideInput, type GuideProgress, type GuideStep } from "@/lib/automation/guide";

export type GuideValues = GuideInput & FollowGateSettings & { match: "contains" | "exact"; enabled: boolean; selectedPostLabel: string };

const PHASES: Array<{ title: string; steps: GuideStep[] }> = [
  { title: "觸發條件", steps: ["name", "source", "posts", "keywords"] },
  { title: "回覆方式", steps: ["reply"] },
  { title: "私訊與啟用", steps: ["message"] },
];

const SOURCES = [
  { value: "all", label: "留言與私訊", description: "貼文 / Reels 留言或私訊符合關鍵字時觸發。" },
  { value: "comment", label: "只有留言", description: "只在貼文或 Reels 留言時觸發。" },
  { value: "dm", label: "只有私訊", description: "只在收到 IG 私訊（含限動回覆）時觸發。" },
] as const;

export function AutomationGuide({
  values,
  progress,
  selectedPost,
  saving,
  onChange,
  onMessageChange,
  onProgressChange,
  onOpenPicker,
  onSave,
}: {
  values: GuideValues;
  progress: GuideProgress;
  selectedPost?: InstagramMediaItem;
  saving: boolean;
  onChange: (values: Partial<GuideValues>) => void;
  onMessageChange: (text: string) => void;
  onProgressChange: (progress: GuideProgress) => void;
  onOpenPicker: () => void;
  onSave: () => void;
}) {
  const steps = guideSteps(values);
  const phaseIndex = PHASES.findIndex((phase) => phase.steps.includes(progress.current));
  const problem = guideStepProblem(progress.current, values, progress);
  const isDm = values.triggerScope === "dm";

  const titles: Record<GuideStep, string> = {
    name: "自動化名稱",
    source: "觸發來源",
    posts: "貼文範圍",
    keywords: "觸發關鍵字",
    reply: isDm ? "回覆延遲" : "延遲與公開回覆",
    message: "私訊內容與啟用",
  };
  const summaries: Record<GuideStep, string> = {
    name: values.name,
    source: SOURCES.find((source) => source.value === values.triggerScope)?.label || "",
    posts: values.postSelectionMode === "specific" ? values.selectedPostLabel : "所有貼文或 Reels",
    keywords: values.keywords,
    reply: [
      values.delayEnabled ? `延遲約 ${values.delaySeconds} 秒` : "不延遲",
      !isDm && values.requireFollow ? "要先追蹤" : "",
      isDm ? "" : values.publicReplyEnabled ? `${values.publicReplyTexts.filter((text) => text.trim()).length} 則公開回覆` : "不公開回覆",
    ]
      .filter(Boolean)
      .join("、"),
    message: "",
  };

  function next() {
    if (problem) return;
    const following = steps[steps.indexOf(progress.current) + 1];
    onProgressChange({
      ...progress,
      done: progress.done.includes(progress.current) ? progress.done : [...progress.done, progress.current],
      current: following || progress.current,
    });
  }

  const content: Record<GuideStep, ReactNode> = {
    name: (
      <input
        value={values.name}
        onChange={(event) => onChange({ name: event.target.value })}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) next();
        }}
        aria-label="自動化名稱"
        data-testid="guide-name"
        className={fieldClass}
      />
    ),
    source: (
      <div className="grid gap-2" role="radiogroup" aria-label="觸發來源">
        {SOURCES.map((source) => (
          <Choice
            key={source.value}
            checked={progress.sourcePicked && values.triggerScope === source.value}
            label={source.label}
            description={source.description}
            testId={`guide-source-${source.value}`}
            onClick={() => {
              onChange({ triggerScope: source.value });
              onProgressChange({ ...progress, sourcePicked: true });
              if (source.value !== "dm") onOpenPicker();
            }}
          />
        ))}
      </div>
    ),
    posts: (
      <div className="grid gap-2">
        <div className="grid gap-2" role="radiogroup" aria-label="貼文範圍">
          <Choice
            checked={progress.postsPicked && values.postSelectionMode === "specific"}
            label="指定貼文或 Reels"
            description="只在你選定的貼文有留言時觸發。"
            testId="guide-posts-specific"
            onClick={() => {
              onChange({ postSelectionMode: "specific" });
              onProgressChange({ ...progress, postsPicked: true });
              if (!values.selectedPostId) onOpenPicker();
            }}
          />
          <Choice
            checked={progress.postsPicked && values.postSelectionMode === "all"}
            label="所有貼文或 Reels"
            description="現有與未來的貼文留言都會觸發。"
            testId="guide-posts-all"
            onClick={() => {
              onChange({ postSelectionMode: "all" });
              onProgressChange({ ...progress, postsPicked: true });
            }}
          />
        </div>
        {progress.postsPicked && values.postSelectionMode === "specific" ? (
          <SelectedPostCard item={selectedPost} selectedId={values.selectedPostId} label={values.selectedPostLabel} onOpen={onOpenPicker} />
        ) : null}
      </div>
    ),
    keywords: (
      <div className="space-y-3">
        <label className="block text-sm">
          <input
            value={values.keywords}
            onChange={(event) => onChange({ keywords: event.target.value })}
            aria-label="觸發關鍵字"
            data-testid="guide-keywords"
            className={fieldClass}
          />
          <span className="mt-1 block text-xs leading-5 text-[var(--text-secondary)]">多個關鍵字用逗號分隔；輸入 * 代表所有訊息都觸發。</span>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-[var(--text-body)]">比對方式</span>
          <select
            value={values.match}
            onChange={(event) => onChange({ match: event.target.value === "exact" ? "exact" : "contains" })}
            className={fieldClass}
          >
            <option value="contains">包含任一關鍵字</option>
            <option value="exact">完全符合</option>
          </select>
        </label>
      </div>
    ),
    reply: (
      <div className="space-y-4">
        <div className="space-y-2">
          <Toggle checked={values.delayEnabled} onChange={(delayEnabled) => onChange({ delayEnabled })} label="延遲後再回覆" />
          {values.delayEnabled ? (
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-[var(--text-body)]">延遲秒數</span>
              <input
                type="number"
                min="0"
                value={values.delaySeconds}
                onChange={(event) => onChange({ delaySeconds: Number(event.target.value) })}
                data-testid="guide-delay"
                className={fieldClass}
              />
              <span className="mt-1 block text-xs leading-5 text-[var(--text-secondary)]">{DELAY_HINT}</span>
            </label>
          ) : null}
        </div>
        {!isDm ? (
          <div className="space-y-3">
            <Toggle
              checked={values.publicReplyEnabled}
              onChange={(publicReplyEnabled) => onChange({ publicReplyEnabled })}
              label="自動公開回覆留言"
            />
            {values.publicReplyEnabled ? (
              <PublicRepliesField texts={values.publicReplyTexts} onChange={(publicReplyTexts) => onChange({ publicReplyTexts })} />
            ) : null}
            <FollowGateField values={values} onChange={onChange} />
          </div>
        ) : null}
      </div>
    ),
    message: (
      <div className="space-y-3">
        {values.message === null ? (
          <p className="text-sm leading-6 text-[var(--text-secondary)]">這個流程沒有固定私訊內容，可在畫布點選其他節點調整。</p>
        ) : (
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-[var(--text-body)]">私訊內容</span>
            <textarea
              value={values.message}
              onChange={(event) => onMessageChange(event.target.value)}
              rows={7}
              data-testid="guide-message"
              className={fieldClass}
            />
          </label>
        )}
        <Toggle checked={values.enabled} onChange={(enabled) => onChange({ enabled })} label="儲存後立即啟用" />
      </div>
    ),
  };

  return (
    <div className="space-y-3" data-testid="automation-guide">
      <div>
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          步驟 {phaseIndex + 1} / {PHASES.length}
        </p>
        <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">{PHASES[phaseIndex].title}</h3>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {PHASES.map((phase, index) => (
            <span key={phase.title} className={`h-1 flex-1 rounded-full ${index <= phaseIndex ? "bg-[var(--primary)]" : "bg-[var(--ip-border)]"}`} />
          ))}
        </div>
      </div>

      <ol className="space-y-2">
        {steps.map((step) => {
          const current = step === progress.current;
          const open = canOpenGuideStep(step, values, progress);
          const complete = progress.done.includes(step) && !guideStepProblem(step, values, progress);
          return (
            <li key={step} className={`rounded-md border ${current ? "border-[var(--primary)] bg-white" : "border-[var(--ip-border)]"}`} data-testid={`guide-step-${step}`}>
              <button
                type="button"
                disabled={!open}
                aria-expanded={current}
                onClick={() => onProgressChange({ ...progress, current: step })}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm disabled:cursor-not-allowed"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    complete ? "border-[var(--teal-dark)] bg-[var(--teal-dark)] text-white" : "border-[var(--ip-border-strong)] text-[var(--text-secondary)]"
                  }`}
                >
                  {complete ? <Check className="h-3 w-3" aria-hidden="true" /> : !open ? <Lock className="h-2.5 w-2.5" aria-hidden="true" /> : null}
                </span>
                <span className={`shrink-0 font-medium ${open ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"}`}>{titles[step]}</span>
                {!current && complete ? <span className="min-w-0 truncate text-xs text-[var(--text-secondary)]">{summaries[step]}</span> : null}
              </button>
              {current ? (
                <div className="space-y-3 px-3 pb-3">
                  {content[step]}
                  {problem ? (
                    <p className="text-xs leading-5 text-amber-800" aria-live="polite" data-testid="guide-problem">
                      {problem}
                    </p>
                  ) : null}
                  {step === "message" ? (
                    <button
                      type="button"
                      onClick={onSave}
                      disabled={saving || !guideFinished(values, progress)}
                      data-testid="guide-save"
                      className="ip-btn ip-btn-primary w-full"
                    >
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                      {saving ? "儲存中…" : values.enabled ? "儲存並啟用" : "儲存"}
                    </button>
                  ) : (
                    <button type="button" onClick={next} disabled={Boolean(problem)} data-testid="guide-next" className="ip-btn ip-btn-primary w-full">
                      下一步
                    </button>
                  )}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Choice({ checked, label, description, testId, onClick }: { checked: boolean; label: string; description: string; testId: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      data-testid={testId}
      className={`rounded-md border p-3 text-left transition ${
        checked
          ? "border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]"
          : "border-[var(--ip-border)] bg-white hover:border-[var(--ip-border-strong)] hover:bg-[var(--ip-surface-muted)]"
      }`}
    >
      <span className="block text-sm font-medium text-[var(--text-primary)]">{label}</span>
      <span className="mt-1 block text-xs leading-5 text-[var(--text-secondary)]">{description}</span>
    </button>
  );
}

function Toggle({ checked, label, onChange }: { checked: boolean; label: string; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-[var(--ip-border)] p-3 text-sm text-[var(--text-body)]">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
