/** App timezone: GMT+7 (Indochina Time) */
export const APP_TIMEZONE = "Asia/Bangkok";

const WEEKDAY_LETTERS_MON_START = ["M", "T", "W", "T", "F", "S", "S"] as const;

/** Current date/time as seen in GMT+7 */
export function nowInAppTz(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: APP_TIMEZONE }));
}

/** YYYY-MM-DD in GMT+7 */
export function toDateIso(d: Date = nowInAppTz()): string {
  return d.toLocaleDateString("en-CA", { timeZone: APP_TIMEZONE });
}

/** e.g. "May 21" in GMT+7 */
export function toLabel(d: Date): string {
  return d.toLocaleDateString("en-US", {
    timeZone: APP_TIMEZONE,
    month: "short",
    day: "numeric",
  });
}

/** Day of month from YYYY-MM-DD (no timezone parsing) */
export function dayNumberFromIso(iso: string): number {
  return parseInt(iso.split("-")[2], 10);
}

/** M–S letter for a calendar date in GMT+7 */
export function weekdayLetterFromIso(iso: string): string {
  const noon = parseIsoToDate(iso);
  const sun0 = noon.getDay();
  const monStartIndex = sun0 === 0 ? 6 : sun0 - 1;
  return WEEKDAY_LETTERS_MON_START[monStartIndex];
}

export function parseIsoToDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function getMondayInAppTz(ref: Date = nowInAppTz()): Date {
  const copy = new Date(ref);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  copy.setHours(12, 0, 0, 0);
  return copy;
}

export function addDays(d: Date, n: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const a = parseIsoToDate(fromIso).getTime();
  const b = parseIsoToDate(toIso).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function isTodayIso(iso: string): boolean {
  return iso === toDateIso();
}

export function formatFullDate(d: Date = nowInAppTz()): string {
  return d.toLocaleDateString("en-GB", {
    timeZone: APP_TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
