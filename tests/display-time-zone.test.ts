import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DISPLAY_TIME_ZONE } from "@/lib/time-zone";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(file) : /\.tsx?$/.test(entry.name) ? [file] : [];
  });
}

describe("displayed times", () => {
  it("uses Taipei time, not the server's UTC", () => {
    const formatted = new Intl.DateTimeFormat("zh-TW", { timeZone: DISPLAY_TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false }).format(
      new Date("2026-12-25T05:15:00.000Z"),
    );
    expect(formatted).toBe("13:15");
  });

  it("names the time zone in every date formatter", () => {
    const missing = sourceFiles("src").filter((file) =>
      readFileSync(file, "utf8")
        .split("new Intl.DateTimeFormat(")
        .slice(1)
        .some((rest) => !rest.slice(0, rest.indexOf("})")).includes("timeZone:")),
    );
    expect(missing).toEqual([]);
  });
});
