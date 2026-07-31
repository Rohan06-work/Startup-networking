"use client";

interface ProfileAnalyticsChartProps {
  data?: number[];
  className?: string;
}

export default function ProfileAnalyticsChart({
  data = [12, 18, 15, 24, 32, 28, 42],
  className = "",
}: ProfileAnalyticsChartProps) {
  const max = Math.max(...data, 1);
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * 300;
      const y = 80 - (val / max) * 60;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className={`rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-purple-500/5 p-4 text-left ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500">
          7-Day Profile Impression Trend
        </span>
        <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
          +{data[data.length - 1]} views today
        </span>
      </div>

      <div className="h-20 w-full relative overflow-hidden">
        <svg viewBox="0 0 300 80" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {/* Fill area */}
          <polygon
            points={`0,80 ${points} 300,80`}
            fill="url(#chartGradient)"
          />
          {/* Line stroke */}
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
        </svg>
      </div>
    </div>
  );
}
