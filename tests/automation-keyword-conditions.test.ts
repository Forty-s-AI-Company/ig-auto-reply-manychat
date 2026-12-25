import { describe, expect, it } from "vitest";
import { syncKeywordConditions } from "@/components/AutomationBuilderClient";

type Nodes = Parameters<typeof syncKeywordConditions>[0];

const node = (id: string, type: "condition" | "send_message", configJson: Record<string, unknown>) =>
  ({
    id,
    position: { x: 0, y: 0 },
    data: { kind: "step", stepType: type, label: id, summary: "", step: { order: 1, type, configJson } },
  }) as unknown as Nodes[number];
const configOf = (nodes: Nodes, id: string) => nodes.find((item) => item.id === id)?.data.step?.configJson;

describe("editing trigger keywords", () => {
  it("updates the condition copied from the trigger, so the DM is still sent", () => {
    const nodes = [
      node("copied", "condition", { source: "commentText", value: "連結, link,資料" }),
      node("own-rule", "condition", { source: "commentText", value: "VIP" }),
      node("message", "send_message", { text: "連結, link, 資料" }),
    ];

    const next = syncKeywordConditions(nodes, "連結, link, 資料", "報名");

    expect(configOf(next, "copied")).toEqual({ source: "commentText", value: "報名" });
    expect(next[1]).toBe(nodes[1]);
    expect(next[2]).toBe(nodes[2]);
  });

  it("keeps following while the keywords are typed one character at a time", () => {
    let nodes = [node("copied", "condition", { value: "連結" })];
    let previous = "連結";
    for (const typed of ["連", "", "報", "報名", "報名,", "報名, 參加"]) {
      nodes = syncKeywordConditions(nodes, previous, typed);
      previous = typed;
    }
    expect(configOf(nodes, "copied")).toEqual({ value: "報名, 參加" });
  });
});
