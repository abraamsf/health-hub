import type { DailyBpmRow } from "@/lib/firestore";
import {
  addDays,
  getMondayInAppTz,
  nowInAppTz,
  parseIsoToDate,
  toDateIso,
  toLabel,
} from "@/lib/timezone";

export type HeartPeriod = "D" | "W" | "M" | "6M" | "Y";

export interface ChartBar {
  label: string;
  date: string;
  value: number;
}

export interface ChartPayload {
  period: HeartPeriod;
  average: number | null;
  rangeLabel: string;
  bars: ChartBar[];
  yMax: number;
}

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatRangeLabel(start: Date, end: Date): string {
  const tz = "Asia/Bangkok";
  const startDay = start.toLocaleDateString("en-GB", { timeZone: tz, day: "numeric" });
  const endDay = end.toLocaleDateString("en-GB", { timeZone: tz, day: "numeric" });
  const endMonth = end.toLocaleDateString("en-GB", { timeZone: tz, month: "short" });
  const year = end.toLocaleDateString("en-GB", { timeZone: tz, year: "numeric" });
  return `${startDay}–${endDay} ${endMonth} ${year}`;
}

function dayLabel(date: Date): string {
  return WEEKDAY_SHORT[date.getDay()];
}

function buildBarsFromDaily(
  days: { date: Date; iso: string }[],
  dailyMap: Map<string, number>
): ChartBar[] {
  return days.map(({ date, iso }) => ({
    label: dayLabel(date),
    date: iso,
    value: dailyMap.get(iso) ?? 0,
  }));
}

function computeAverage(bars: ChartBar[]): number | null {
  const withData = bars.filter((b) => b.value > 0);
  if (!withData.length) return null;
  return Math.round(
    withData.reduce((s, b) => s + b.value, 0) / withData.length
  );
}

function computeYMax(bars: ChartBar[]): number {
  const max = Math.max(...bars.map((b) => b.value), 60);
  return Math.ceil(max / 30) * 30 || 120;
}

export function buildWeekChart(dailyRows: DailyBpmRow[]): ChartPayload {
  const monday = getMondayInAppTz();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    return { date: d, iso: toDateIso(d) };
  });
  const map = new Map(dailyRows.map((r) => [r.day, r.avg_bpm]));
  const bars = buildBarsFromDaily(days, map);
  const end = addDays(monday, 6);

  return {
    period: "W",
    average: computeAverage(bars),
    rangeLabel: formatRangeLabel(monday, end),
    bars,
    yMax: computeYMax(bars),
  };
}

export function buildDayChart(
  dayIso: string,
  hourly: { hour: string; avg_bpm: number }[]
): ChartPayload {
  const date = parseIsoToDate(dayIso);
  const hourMap = new Map(hourly.map((h) => [parseInt(h.hour, 10), h.avg_bpm]));
  const bars: ChartBar[] = Array.from({ length: 24 }, (_, h) => ({
    label: h % 6 === 0 ? `${h}` : "",
    date: `${dayIso}T${String(h).padStart(2, "0")}`,
    value: hourMap.get(h) ?? 0,
  }));

  return {
    period: "D",
    average: computeAverage(bars),
    rangeLabel: toLabel(date),
    bars,
    yMax: computeYMax(bars),
  };
}

export function buildMonthChart(dailyRows: DailyBpmRow[]): ChartPayload {
  const today = nowInAppTz();
  const start = addDays(today, -29);
  const days: { date: Date; iso: string }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = addDays(start, i);
    days.push({ date: d, iso: toDateIso(d) });
  }
  const map = new Map(dailyRows.map((r) => [r.day, r.avg_bpm]));
  const bars = days.map(({ date, iso }, i) => ({
    label: i % 5 === 0 ? String(date.getDate()) : "",
    date: iso,
    value: map.get(iso) ?? 0,
  }));

  return {
    period: "M",
    average: computeAverage(bars),
    rangeLabel: formatRangeLabel(start, today),
    bars,
    yMax: computeYMax(bars),
  };
}

export function buildSixMonthChart(dailyRows: DailyBpmRow[]): ChartPayload {
  const today = nowInAppTz();
  const weeks: { start: Date; end: Date; iso: string }[] = [];
  for (let w = 25; w >= 0; w--) {
    const end = addDays(today, -w * 7);
    const start = addDays(end, -6);
    weeks.push({ start, end, iso: toDateIso(end) });
  }

  const bars: ChartBar[] = weeks.map(({ start, end, iso }) => {
    const startIso = toDateIso(start);
    const endIso = toDateIso(end);
    const inRange = dailyRows.filter((r) => r.day >= startIso && r.day <= endIso);
    const value =
      inRange.length > 0
        ? Math.round(inRange.reduce((s, r) => s + r.avg_bpm, 0) / inRange.length)
        : 0;
    return {
      label: end.toLocaleDateString("en-US", {
        timeZone: "Asia/Bangkok",
        month: "short",
      }).slice(0, 1),
      date: iso,
      value,
    };
  });

  const rangeStart = weeks[0].start;
  return {
    period: "6M",
    average: computeAverage(bars),
    rangeLabel: formatRangeLabel(rangeStart, today),
    bars,
    yMax: computeYMax(bars),
  };
}

export function buildYearChart(dailyRows: DailyBpmRow[]): ChartPayload {
  const today = nowInAppTz();
  const months: { date: Date; iso: string }[] = [];
  for (let m = 11; m >= 0; m--) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 1, 12, 0, 0);
    months.push({ date: d, iso: toDateIso(d) });
  }

  const bars: ChartBar[] = months.map(({ date, iso }) => {
    const y = date.getFullYear();
    const mo = date.getMonth();
    const inMonth = dailyRows.filter((r) => {
      const rd = parseIsoToDate(r.day);
      return rd.getFullYear() === y && rd.getMonth() === mo;
    });
    const value =
      inMonth.length > 0
        ? Math.round(inMonth.reduce((s, r) => s + r.avg_bpm, 0) / inMonth.length)
        : 0;
    return {
      label: date.toLocaleDateString("en-US", {
        timeZone: "Asia/Bangkok",
        month: "short",
      }).slice(0, 1),
      date: iso,
      value,
    };
  });

  const rangeStart = months[0].date;
  return {
    period: "Y",
    average: computeAverage(bars),
    rangeLabel: formatRangeLabel(rangeStart, today),
    bars,
    yMax: computeYMax(bars),
  };
}

export function getDateRangeForPeriod(period: HeartPeriod): {
  start: string;
  end: string;
} {
  const today = nowInAppTz();
  const end = toDateIso(today);

  switch (period) {
    case "D":
      return { start: end, end };
    case "W": {
      const monday = getMondayInAppTz(today);
      return { start: toDateIso(monday), end: toDateIso(addDays(monday, 6)) };
    }
    case "M":
      return { start: toDateIso(addDays(today, -29)), end };
    case "6M":
      return { start: toDateIso(addDays(today, -182)), end };
    case "Y":
      return {
        start: toDateIso(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())),
        end,
      };
  }
}
