import { cn } from "@/lib/utils/helpers";

export function AnswerQualityIndicator({ text }: { text: string }) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const numbers = text.match(/\b\d+(?:\.\d+)?(?:%|k|m|x|\$)?\b/gi) || [];
  const hasNumbers = numbers.length > 0;
  const hasSpecifics = words >= 25 && hasNumbers;

  let label = "Keep going...";
  let tip = "Type a direct answer with evidence";
  let color = "text-muted-foreground";
  let barWidth = "10%";

  if (words === 0) {
    label = "Ready to respond";
    tip = "Start typing your defense...";
    barWidth = "0%";
  } else if (words < 10) {
    label = "Too brief";
    tip = "Investors discount single-sentence answers. Add context.";
    color = "text-rose-500";
    barWidth = "20%";
  } else if (!hasNumbers && words < 25) {
    label = "General narrative";
    tip = "Add specific numbers (e.g. CAC, 30 days, $499/mo, 80%)";
    color = "text-amber-500";
    barWidth = "45%";
  } else if (hasNumbers && !hasSpecifics) {
    label = "Good direction";
    tip = "Metrics detected! Tie them to the buyer's pain.";
    color = "text-blue-500";
    barWidth = "70%";
  } else if (hasSpecifics) {
    label = "High conviction answer";
    tip = "Strong specificity & metrics. The committee will respect this.";
    color = "text-emerald-500";
    barWidth = "100%";
  }

  return (
    <div className="space-y-1.5 bg-slate-50/80 dark:bg-card/50 p-2 rounded-xl border border-border/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn("text-[10px] font-black uppercase tracking-wider transition-colors duration-300", color)}>
            {label}
          </span>
          <span className="text-[10px] text-muted-foreground hidden sm:inline">• {tip}</span>
        </div>
        <div className="flex items-center gap-2">
          {hasNumbers && (
            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
              {numbers.length} metrics
            </span>
          )}
          <span className="text-[10px] text-muted-foreground font-semibold">{words} words</span>
        </div>
      </div>
      <div className="h-1 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            words === 0
              ? "bg-transparent"
              : words < 10
                ? "bg-rose-500"
                : !hasNumbers
                  ? "bg-amber-500"
                  : hasSpecifics
                    ? "bg-emerald-500"
                    : "bg-blue-500"
          )}
          style={{ width: barWidth }}
        />
      </div>
    </div>
  );
}
