import { Users, Eye, CheckCircle, Award } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface HiringKanbanMetricsProps {
  totalCandidates: number;
  activeInterviews: number;
  totalHired: number;
  avgMatchScore: number;
}

export function HiringKanbanMetrics({
  totalCandidates,
  activeInterviews,
  totalHired,
  avgMatchScore,
}: HiringKanbanMetricsProps) {
  const items = [
    { label: "Total Pipeline", val: totalCandidates, icon: Users, color: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20" },
    { label: "Interviews", val: activeInterviews, icon: Eye, color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
    { label: "Hired Team", val: totalHired, icon: CheckCircle, color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
    { label: "Avg Fit Match", val: `${avgMatchScore}%`, icon: Award, color: "text-rose-500 bg-rose-500/10 border-rose-500/20" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item, idx) => (
        <div key={idx} className="premium-glass-card border border-white/40 bg-white/30 dark:border-border/60 dark:bg-card/30 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className={cn("p-3 rounded-xl border flex items-center justify-center", item.color)}>
            <item.icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-zinc-550">{item.label}</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{item.val}</h3>
          </div>
        </div>
      ))}
    </div>
  );
}
