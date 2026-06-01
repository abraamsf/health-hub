"use client";

import type { ChartBar } from "@/lib/heartrate-chart";

interface HeartRateBarChartProps {
  bars: ChartBar[];
  yMax: number;
}

function formatYTick(value: number): string {
  if (value >= 1000) return value.toLocaleString();
  return String(value);
}

export function HeartRateBarChart({ bars, yMax }: HeartRateBarChartProps) {
  const ticks = [0, Math.round(yMax * 0.33), Math.round(yMax * 0.66), yMax].filter(
    (v, i, arr) => arr.indexOf(v) === i
  );

  const visibleLabels = bars.map((b, i) => {
    if (bars.length <= 7) return b.label;
    if (bars.length <= 12) return i % 2 === 0 ? b.label : "";
    return i % 5 === 0 ? b.label : "";
  });

  return (
    <div className="relative w-full select-none h-[220px] sm:h-[260px] lg:h-[300px]">
      {/* Y-axis + grid */}
      <div className="absolute inset-0 flex">
        <div className="flex-1 relative mr-10">
          {ticks.slice(1).map((tick) => {
            const pct = (tick / yMax) * 100;
            return (
              <div
                key={tick}
                className="absolute left-0 right-0 border-t border-dashed border-[#3a3a3c]"
                style={{ bottom: `${pct}%` }}
              />
            );
          })}
          {/* Vertical day separators */}
          <div className="absolute inset-0 flex items-end gap-px sm:gap-1">
            {bars.map((bar, i) => (
              <div
                key={`${bar.date}-${i}`}
                className="flex-1 h-full flex flex-col justify-end items-center relative min-w-0"
              >
                {i > 0 && (
                  <div className="absolute left-0 top-2 bottom-8 w-px border-l border-dashed border-[#3a3a3c]/80" />
                )}
                <div
                  className="w-[80%] max-w-[56px] rounded-t-[4px] transition-all duration-500 ease-out"
                  style={{
                    height: bar.value > 0 ? `${Math.max((bar.value / yMax) * 100, 4)}%` : "0%",
                    background: "linear-gradient(180deg, #e08898 0%, #c9607a 100%)",
                    minHeight: bar.value > 0 ? 4 : 0,
                  }}
                  title={bar.value > 0 ? `${bar.value} BPM` : undefined}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="w-10 flex flex-col justify-between text-[10px] text-[#636366] tabular-nums py-1">
          {[...ticks].reverse().map((tick) => (
            <span key={tick}>{formatYTick(tick)}</span>
          ))}
        </div>
      </div>

      {/* X-axis labels */}
      <div className="absolute -bottom-6 left-0 right-10 flex">
        {bars.map((bar, i) => (
          <div
            key={`lbl-${bar.date}`}
            className="flex-1 text-center text-[11px] text-[#636366] font-medium"
          >
            {visibleLabels[i] || (bars.length <= 7 ? bar.label : "")}
          </div>
        ))}
      </div>
    </div>
  );
}
