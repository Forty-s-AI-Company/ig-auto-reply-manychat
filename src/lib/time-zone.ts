/** Dates are rendered on servers that run in UTC, so every formatter must name the zone. */
export const DISPLAY_TIME_ZONE = "Asia/Taipei";

/**
 * For client components: server and browser can put different invisible spaces between the date
 * and the time, which React reports as a hydration mismatch.
 */
export function formatDateTimeLabel(value: Date | string) {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: DISPLAY_TIME_ZONE,
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date(value))
    .replace(/\s/g, " ");
}
