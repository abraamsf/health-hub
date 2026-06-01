"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { HeartRateBarChart } from "@/components/heartrate/HeartRateBarChart";
import { AccountPanel } from "@/components/heartrate/AccountPanel";
import { HeartRateLive } from "@/components/heartrate/HeartRateLive";
import type { ChartPayload, HeartPeriod } from "@/lib/heartrate-chart";
import { buildDayChart, buildWeekChart, buildMonthChart, buildSixMonthChart, buildYearChart, getDateRangeForPeriod } from "@/lib/heartrate-chart";
import { getDailyAverages, getHourlyAveragesForDay, getRecentHeartRates } from "@/lib/firestore";
import { parseIsoToDate } from "@/lib/timezone";

const PERIODS: { id: HeartPeriod; label: string }[] = [
  { id: "D", label: "D" },
  { id: "W", label: "W" },
  { id: "M", label: "M" },
  { id: "6M", label: "6M" },
  { id: "Y", label: "Y" },
];

type DashboardTab = "summary" | "live" | "account";

export function HeartRateDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<DashboardTab>("summary");
  const [period, setPeriod] = useState<HeartPeriod>("W");
  const [chart, setChart] = useState<ChartPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { start, end } = getDateRangeForPeriod(period);
      const startDate = parseIsoToDate(start);
      const endDate = parseIsoToDate(end);

      let newChart: ChartPayload;
      if (period === "D") {
        const hourly = await getHourlyAveragesForDay(user.id, startDate, endDate);
        newChart = buildDayChart(end, hourly);
      } else {
        const dailyRows = await getDailyAverages(user.id, startDate, endDate);
        if (period === "W") newChart = buildWeekChart(dailyRows);
        else if (period === "M") newChart = buildMonthChart(dailyRows);
        else if (period === "6M") newChart = buildSixMonthChart(dailyRows);
        else newChart = buildYearChart(dailyRows);
      }

      setChart(newChart);
    } catch (err) {
      console.error("Error loading chart data", err);
    } finally {
      setLoading(false);
    }
  }, [user, period]);

  useEffect(() => {
    if (activeTab === "summary") load();
  }, [load, activeTab]);

  const averageDisplay =
    chart?.average != null ? `${chart.average} BPM` : "— BPM";

  return (
    <div className="min-h-screen text-white w-full max-w-6xl mx-auto flex flex-col px-6 sm:px-10 lg:px-12">
      <header className="flex items-center justify-between pt-6 pb-2">
        <div className="w-10" />
        <h1 className="text-[17px] font-semibold tracking-tight">
          {activeTab === "account" ? "Account" : activeTab === "live" ? "Live" : "Heart Rate"}
        </h1>
        <div className="w-10" />
      </header>

      {activeTab === "account" ? (
        <AccountPanel onBack={() => setActiveTab("summary")} />
      ) : activeTab === "live" ? (
        <HeartRateLive />
      ) : (
        <>
          {/* Period selector — larger tap targets */}
          <div className="mt-4 w-full max-w-2xl mx-auto">
            <div
              className="grid grid-cols-5 gap-1 rounded-[12px] bg-[#1c1c1e] p-1.5"
              role="tablist"
              aria-label="Time period"
            >
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={period === p.id}
                  onClick={() => setPeriod(p.id)}
                  className={`min-h-[44px] px-2 py-2.5 text-[15px] sm:text-[16px] font-semibold rounded-[10px] transition-colors ${
                    period === p.id
                      ? "bg-[#636366] text-white shadow-sm"
                      : "text-[#8e8e93] hover:text-white hover:bg-[#2c2c2e]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 max-w-2xl mx-auto w-full">
            <p className="text-[11px] font-semibold text-[#8e8e93] tracking-wide uppercase">
              Average
            </p>
            <p className="text-[34px] font-bold leading-tight mt-0.5 tracking-tight">
              {loading ? "…" : averageDisplay}
            </p>
            {chart && (
              <p className="text-[15px] text-[#8e8e93] mt-1">{chart.rangeLabel}</p>
            )}
          </div>

          <div className="mt-8 mb-4 flex-1 min-h-[280px] w-full max-w-2xl mx-auto">
            {loading || !chart ? (
              <div className="h-[220px] flex items-center justify-center text-[#636366] text-sm">
                Loading…
              </div>
            ) : (
              <HeartRateBarChart bars={chart.bars} yMax={chart.yMax} />
            )}
          </div>

          <div className="mt-4 max-w-2xl mx-auto w-full">
            <div className="flex items-center justify-between rounded-[14px] bg-[#1c1c1e] px-4 py-3.5">
              <span className="text-[17px] font-medium">Trend</span>
              <span className="text-[17px] text-[#636366]">Unavailable</span>
            </div>
          </div>

          <div className="mt-8 pb-28 max-w-2xl mx-auto w-full">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[22px] font-bold">Highlights</h2>
              <button type="button" className="text-[17px] text-[#0a84ff] font-medium">
                Show All
              </button>
            </div>
            <div className="rounded-[14px] bg-[#1c1c1e] p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[#c9607a] text-lg" aria-hidden>
                  ♥
                </span>
                <span className="font-semibold text-[15px]">Heart Rate</span>
              </div>
              <p className="text-[15px] text-[#ebebf5] leading-snug">
                {chart?.average != null ? (
                  <>
                    Your average heart rate this period is{" "}
                    <strong>{chart.average} BPM</strong>.
                    {chart.average < 60 && " Readings are on the lower side."}
                    {chart.average > 100 && " Readings are elevated — rest if needed."}
                    {chart.average >= 60 &&
                      chart.average <= 100 &&
                      " You're in a typical resting range."}
                  </>
                ) : (
                  "Log readings from your ESP32 or send test data to see highlights here."
                )}
              </p>
            </div>
          </div>
        </>
      )}

      <nav className="fixed bottom-0 left-0 right-0 flex items-center justify-center px-6 sm:px-10 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 bg-gradient-to-t from-black via-black/95 to-transparent">
        <div className="flex rounded-full bg-[#1c1c1e] p-1.5 gap-1 shadow-lg">
          <button
            type="button"
            onClick={() => setActiveTab("summary")}
            className={`flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-full text-[13px] font-semibold transition-colors min-h-[44px] ${
              activeTab === "summary"
                ? "bg-[#2c2c2e] text-[#0a84ff]"
                : "text-[#8e8e93] hover:text-white"
            }`}
            aria-current={activeTab === "summary" ? "page" : undefined}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0" aria-hidden>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            Summary
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("live")}
            className={`flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-full text-[13px] font-semibold transition-colors min-h-[44px] ${
              activeTab === "live"
                ? "bg-[#2c2c2e] text-[#c9607a]"
                : "text-[#8e8e93] hover:text-white"
            }`}
            aria-current={activeTab === "live" ? "page" : undefined}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <polyline points="1 12 5 12 7 6 9 18 11 10 13 14 15 12 23 12" />
            </svg>
            Live
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("account")}
            className={`flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-full text-[13px] font-semibold transition-colors min-h-[44px] ${
              activeTab === "account"
                ? "bg-[#2c2c2e] text-[#0a84ff]"
                : "text-[#8e8e93] hover:text-white"
            }`}
            aria-current={activeTab === "account" ? "page" : undefined}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0" aria-hidden>
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z" />
            </svg>
            Account
          </button>
        </div>
      </nav>
    </div>
  );
}
