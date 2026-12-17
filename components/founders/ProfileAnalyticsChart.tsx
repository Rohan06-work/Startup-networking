"use client";

interface ProfileAnalyticsChartProps {
  data?: number[];
  className?: string;
}

export default function ProfileAnalyticsChart({
  data = [0, 0, 0, 0, 0, 0, 0],
  className = "",
}: ProfileAnalyticsChartProps) {
  const safeData = data.length > 0 ? data : [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(...safeData, 1);
  const todayViews = safeData[safeData.length - 1] ?? 0;
  const points = safeData
    .map((val, idx) => {
      const x = safeData.length > 1 ? (idx / (safeData.length - 1)) * 300 : 150;
      const y = 76 - (val / max) * 58;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className={`rounded-2xl border border-border bg-background/60 p-4 text-left ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          7-Day Profile Views
        </span>
        <span className="text-xs font-semibold tabular-nums text-blue-600 dark:text-blue-400">
          {todayViews} {todayViews === 1 ? "view" : "views"} today
        </span>
      </div>

      <div className="h-20 w-full relative overflow-hidden">
        <svg viewBox="0 0 300 80" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <polygon points={`0,80 ${points} 300,80`} fill="url(#chartGradient)" />
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
        </svg>
      </div>
    </div>
  );
}
