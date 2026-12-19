import { describe, expect, it } from "vitest";
import { findUnfilledPlaceholders } from "@/lib/automation/placeholders";

describe("automation message placeholders", () => {
  it("reports template placeholders the engine cannot fill", () => {
    expect(findUnfilledPlaceholders("常見問題：{{faq_link}}，官網 {{ website_link }}，再看 {{faq_link}}")).toEqual([
      "{{faq_link}}",
      "{{website_link}}",
    ]);
  });

  it("accepts placeholders the engine fills and plain text", () => {
    expect(findUnfilledPlaceholders("下載：{{demo_link}}")).toEqual([]);
    expect(findUnfilledPlaceholders("沒有任何佔位符 {單括號}")).toEqual([]);
    expect(findUnfilledPlaceholders("")).toEqual([]);
  });
});
