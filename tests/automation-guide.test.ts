import { describe, expect, it } from "vitest";
import { canOpenGuideStep, guideFinished, guideStepProblem, guideSteps, newGuide, type GuideInput, type GuideProgress } from "@/lib/automation/guide";

const input: GuideInput = {
  name: "留言自動私訊連結",
  triggerScope: "all",
  postSelectionMode: "specific",
  selectedPostId: "",
  keywords: "連結",
  delayEnabled: true,
  delaySeconds: 3,
  publicReplyEnabled: true,
  publicReplyTexts: ["已私訊"],
  message: "連結在這：https://example.test",
};
const upTo = (...done: GuideProgress["done"]): GuideProgress => ({ ...newGuide, done, sourcePicked: true, postsPicked: true });

describe("beginner automation guide", () => {
  it("opens only the name at first and needs an explicit choice for the source", () => {
    expect(canOpenGuideStep("name", input, newGuide)).toBe(true);
    expect(canOpenGuideStep("source", input, newGuide)).toBe(false);
    expect(guideStepProblem("source", input, newGuide)).not.toBe("");
    expect(guideStepProblem("name", { ...input, name: " " }, newGuide)).not.toBe("");
  });

  it("does not reach keywords before a post is chosen, and skips posts for DMs", () => {
    const progress = upTo("name", "source", "posts");
    expect(canOpenGuideStep("keywords", input, progress)).toBe(false);
    expect(canOpenGuideStep("keywords", { ...input, selectedPostId: "p1" }, progress)).toBe(true);
    expect(canOpenGuideStep("keywords", { ...input, postSelectionMode: "all" }, progress)).toBe(true);
    expect(guideSteps({ triggerScope: "dm" })).not.toContain("posts");
  });

  it("finishes only when the template link was replaced", () => {
    const ready = { ...input, selectedPostId: "p1" };
    const progress = upTo("name", "source", "posts", "keywords", "reply");
    expect(guideFinished({ ...ready, message: "連結：{{link}}" }, progress)).toBe(false);
    expect(guideFinished(ready, progress)).toBe(true);
    expect(guideFinished({ ...ready, publicReplyTexts: [" "] }, progress)).toBe(false);
  });
});
