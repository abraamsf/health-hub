"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

const MAX_HISTORY = 45;

interface Point {
  bpm: number;
  ts: string;
}

function Sparkline({ points }: { points: Point[] }) {
  if (points.length < 2) return null;
  const W = 400;
  const H = 100;
  const PX = 4;
  const PY = 14;
  const bpms = points.map((p) => p.bpm);
  const lo = Math.min(...bpms) - 5;
  const hi = Math.max(...bpms) + 5;
  const range = hi - lo || 1;

  const coords = points.map((p, i) => {
    const x = PX + (i / (points.length - 1)) * (W - PX * 2);
    const y = H - PY - ((p.bpm - lo) / range) * (H - PY * 2);
    return [x, y] as [number, number];
  });

  const linePath = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

  const fillPoints = [
    `${coords[0][0]},${H}`,
    ...coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`),
    `${coords[coords.length - 1][0]},${H}`,
  ].join(" ");

  const [lx, ly] = coords[coords.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="liveSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9607a" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#c9607a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={fillPoints} fill="url(#liveSparkFill)" />
      <path
        d={linePath}
        fill="none"
        stroke="#c9607a"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lx} cy={ly} r="4" fill="#c9607a" />
      <circle cx={lx} cy={ly} r="8" fill="#c9607a" fillOpacity="0.2" className="animate-ping" />
    </svg>
  );
}

export function HeartRateLive() {
  const { user } = useAuth();
  const [points, setPoints] = useState<Point[]>([]);
  const [status, setStatus] = useState<"connecting" | "live" | "error">("connecting");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    if (!user) return;
    setStatus("connecting");

    const logsRef = collection(db, "users", user.id, "heartrate_logs");
    const q = query(logsRef, orderBy("recordedAt", "desc"), limit(MAX_HISTORY));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs
          .map((doc) => ({
            bpm: doc.data().bpm as number,
            ts: (doc.data().recordedAt?.toDate() as Date | undefined)?.toLocaleTimeString(
              "en-US",
              { timeZone: "Asia/Bangkok", hour12: false }
            ) ?? "",
            date: doc.data().recordedAt?.toDate() as Date | undefined,
          }))
          .filter((d) => d.date != null)
          .sort((a, b) => a.date!.getTime() - b.date!.getTime());

        setPoints(docs.map((d) => ({ bpm: d.bpm, ts: d.ts })));
        setStatus("live");
        setErrMsg("");
      },
      (error) => {
        console.error("Live data error", error);
        setStatus("error");
        setErrMsg(error.message);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const current = points[points.length - 1];
  const beatMs = current ? Math.round(60000 / current.bpm) : 850;

  return (
    <div className="pb-28 max-w-2xl mx-auto w-full">
      <div className="flex items-center gap-2 mb-6">
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            status === "live"
              ? "bg-green-400 animate-pulse"
              : status === "error"
              ? "bg-[#ff453a]"
              : "bg-[#636366]"
          }`}
        />
        <span className="text-xs font-semibold uppercase tracking-wider text-[#8e8e93]">
          {status === "live" ? "Live" : status === "error" ? "Error" : "Connecting…"}
        </span>
        {errMsg && <span className="text-xs text-[#ff453a] truncate">{errMsg}</span>}
      </div>

      <div className="text-center mt-2">
        <div
          className="inline-block text-[#c9607a] mb-5"
          style={{ animation: `heartbeat ${beatMs}ms ease-in-out infinite` }}
        >
          <svg viewBox="0 0 24 24" className="w-16 h-16 fill-current mx-auto" aria-hidden>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>

        <p className="text-[11px] font-semibold text-[#8e8e93] tracking-wide uppercase">
          Heart Rate
        </p>
        <div className="flex items-end justify-center gap-2 mt-1">
          <span className="text-[88px] font-bold leading-none tracking-tight tabular-nums">
            {current?.bpm ?? "—"}
          </span>
          <span className="text-[22px] text-[#8e8e93] mb-5">BPM</span>
        </div>
        {current && (
          <p className="text-[14px] text-[#636366] mt-1">{current.ts}</p>
        )}
      </div>

      <div className="mt-10 px-1">
        {points.length > 1 ? (
          <>
            <p className="text-[11px] font-semibold text-[#8e8e93] tracking-wide uppercase mb-3">
              Recent readings
            </p>
            <Sparkline points={points} />
          </>
        ) : (
          <div className="h-[100px] flex items-center justify-center text-[#636366] text-sm">
            Waiting for data…
          </div>
        )}
      </div>

      <div className="mt-8 rounded-[14px] bg-[#1c1c1e] px-4 py-3 flex items-center gap-3">
        <span className="text-[11px] text-[#636366] font-mono flex-1 truncate">
          Firestore Realtime
        </span>
        <span className="text-[11px] text-[#8e8e93] shrink-0">source</span>
      </div>
    </div>
  );
}
