import { cn } from "@/lib/utils/helpers";

interface DashboardMilestoneLifecycleProps {
  pendingConnectionRequestsCount: number;
  recentApplicationsCount: number;
  acceptedConnectionsCount: number;
  startupsCount: number;
}

export function DashboardMilestoneLifecycle({
  pendingConnectionRequestsCount,
  recentApplicationsCount,
  acceptedConnectionsCount,
  startupsCount,
}: DashboardMilestoneLifecycleProps) {
  const lifecycleStages = [
    { stage: "Drafting", count: "1 Ready", active: false, desc: "Pitches & specs", color: "text-muted-foreground bg-muted/40" },
    { stage: "Submitted", count: `${pendingConnectionRequestsCount} Pending`, active: true, desc: "Awaiting partner review", color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30" },
    { stage: "In Review", count: `${recentApplicationsCount} Queued`, active: false, desc: "Evaluation committee", color: "text-amber-600 dark:text-amber-400 bg-amber-500/10" },
    { stage: "Synergy Sync", count: `${acceptedConnectionsCount} Matched`, active: false, desc: "Connector warm intros", color: "text-violet-600 dark:text-violet-400 bg-violet-500/10" },
    { stage: "Awarded / Offer", count: `${startupsCount} Active`, active: false, desc: "Milestone unlocked", color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10" },
  ];

  return (
    <section className="mb-10 rounded-3xl border border-border/80 bg-card/85 backdrop-blur-xl p-6 shadow-soft text-left relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-border/60 pb-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
            Ecosystem Progress • YC &amp; Techstars Standard
          </span>
          <h3 className="font-display font-black text-lg text-foreground mt-1.5">
            Submission Lifecycle &amp; Milestone Accountability
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Live Status
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {lifecycleStages.map((item, idx) => (
          <div
            key={item.stage}
            className={cn(
              "p-3 rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm flex flex-col justify-between transition-all hover:border-primary/30",
              item.active && "border-blue-500/40 bg-blue-500/[0.04] shadow-2xs"
            )}
          >
            <div>
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-muted-foreground block">
                Stage 0{idx + 1}
              </span>
              <p className="text-xs font-black text-foreground mt-0.5">{item.stage}</p>
              <p className="text-[10px] font-medium text-muted-foreground mt-0.5 truncate">{item.desc}</p>
            </div>
            <span className={cn("mt-2 inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md self-start border border-border/40", item.color)}>
              {item.count}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
