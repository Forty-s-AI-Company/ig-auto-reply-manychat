import { publicReplyOptions } from "@/lib/automation/human-pacing";
import { findUnfilledPlaceholders } from "@/lib/automation/placeholders";

export type GuideStep = "name" | "source" | "posts" | "keywords" | "reply" | "message";

export type GuideProgress = {
  current: GuideStep;
  /** Steps the person has already confirmed with 下一步. */
  done: GuideStep[];
  /** The draft always holds some value here, so remember whether the person actually chose it. */
  sourcePicked: boolean;
  postsPicked: boolean;
};

export type GuideInput = {
  name: string;
  triggerScope: "all" | "dm" | "comment";
  postSelectionMode: string;
  selectedPostId: string;
  keywords: string;
  delayEnabled: boolean;
  delaySeconds: number;
  publicReplyEnabled: boolean;
  publicReplyTexts: string[];
  /** Null when the flow has no message step to fill in. */
  message: string | null;
};

const ALL_STEPS: GuideStep[] = ["name", "source", "posts", "keywords", "reply", "message"];

export const newGuide: GuideProgress = { current: "name", done: [], sourcePicked: false, postsPicked: false };
export const finishedGuide: GuideProgress = { current: "name", done: ALL_STEPS, sourcePicked: true, postsPicked: true };

export function guideSteps(input: Pick<GuideInput, "triggerScope">) {
  return input.triggerScope === "dm" ? ALL_STEPS.filter((step) => step !== "posts") : ALL_STEPS;
}

/** What is still missing in a step, or an empty string when the person may go on. */
export function guideStepProblem(step: GuideStep, input: GuideInput, progress: GuideProgress) {
  if (step === "name") return input.name.trim() ? "" : "請輸入自動化名稱。";
  if (step === "source") return progress.sourcePicked ? "" : "請選擇一個觸發來源。";
  if (step === "posts") {
    if (!progress.postsPicked) return "請選擇貼文範圍。";
    return input.postSelectionMode === "specific" && !input.selectedPostId ? "請選擇一篇貼文或 Reels。" : "";
  }
  if (step === "keywords") return input.keywords.split(",").some((keyword) => keyword.trim()) ? "" : "請至少輸入一個關鍵字。";
  if (step === "reply") {
    if (input.delayEnabled && !(input.delaySeconds >= 0)) return "請輸入延遲秒數。";
    if (input.triggerScope === "dm" || !input.publicReplyEnabled) return "";
    const replies = publicReplyOptions({ publicReplyTexts: input.publicReplyTexts });
    if (!replies.length) return "請至少輸入一則公開回覆。";
    const unfilled = replies.flatMap(findUnfilledPlaceholders);
    return unfilled.length ? `請把 ${unfilled.join("、")} 換成實際內容。` : "";
  }
  if (input.message === null) return "";
  if (!input.message.trim()) return "請輸入私訊內容。";
  const unfilled = findUnfilledPlaceholders(input.message);
  return unfilled.length ? `請把 ${[...new Set(unfilled)].join("、")} 換成實際的連結或文字。` : "";
}

/** A step opens only when every step before it is complete and confirmed. */
export function canOpenGuideStep(step: GuideStep, input: GuideInput, progress: GuideProgress) {
  const steps = guideSteps(input);
  return steps
    .slice(0, steps.indexOf(step))
    .every((previous) => progress.done.includes(previous) && !guideStepProblem(previous, input, progress));
}

export function guideFinished(input: GuideInput, progress: GuideProgress) {
  return canOpenGuideStep("message", input, progress) && !guideStepProblem("message", input, progress);
}
