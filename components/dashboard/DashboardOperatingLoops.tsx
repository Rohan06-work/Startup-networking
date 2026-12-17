import Link from "next/link";
import {
  Activity,
  Flame,
  ArrowRight,
  PencilLine,
  BookOpenCheck,
  Gauge,
  Sparkles,
  Users,
  MessageSquare,
  UserRoundPlus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickAction {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  color: "blue" | "violet" | "emerald" | "amber";
}

interface DashboardOperatingLoopsProps {
  billingTier: string;
  strongestMetric: {
    label: string;
    value: string | number;
  };
}

export function DashboardOperatingLoops({
  billingTier,
  strongestMetric,
}: DashboardOperatingLoopsProps) {
  let quickActions: QuickAction[] = [];

  if (billingTier === "founder") {
    quickActions = [
      { label: "Post a Job", description: "Draft transparent salaries, equity, and questions.", href: "/dashboard/jobs/new", icon: PencilLine, color: "blue" },
      { label: "Review Applications", description: "Review direct applications, resumes, and questionnaires.", href: "/dashboard/recruiting?tab=applications", icon: BookOpenCheck, color: "violet" },
      { label: "Hiring Pipeline", description: "Organize sourced talent in active pipeline stages.", href: "/dashboard/recruiting?tab=pipeline", icon: Gauge, color: "emerald" },
      { label: "AI Synergy Room", description: "Check sprint and culture alignment score.", href: "/dashboard/sandbox/synergy-room", icon: Sparkles, color: "amber" },
    ];
  } else if (billingTier === "recruiter") {
    quickActions = [
      { label: "Talent Scouting", description: "Search community database with semantic queries.", href: "/dashboard/recruiting?tab=pipeline", icon: Sparkles, color: "amber" },
      { label: "Manage Clients", description: "Manage hiring pipelines for your startups.", href: "/dashboard/recruiting?tab=pipeline", icon: Users, color: "violet" },
      { label: "Outreach Center", description: "Generate AI-assisted recruiter outreach notes.", href: "/dashboard/recruiting?tab=pipeline", icon: MessageSquare, color: "blue" },
      { label: "Post client role", description: "Add new opportunities to the platform.", href: "/dashboard/jobs/new", icon: PencilLine, color: "emerald" },
    ];
  } else {
    // builder
    quickActions = [
      { label: "Share an update", description: "Post traction, asks, blockers, or what shipped today.", href: "/dashboard/feed", icon: PencilLine, color: "blue" },
      { label: "Find warm intros", description: "Turn network context into the next high-trust conversation.", href: "/dashboard/warm-intros", icon: UserRoundPlus, color: "violet" },
      { label: "Review matches", description: "Scan founder, startup, and hiring recommendations.", href: "/dashboard/matches", icon: Gauge, color: "emerald" },
      { label: "AI Synergy Room", description: "Test compatibility alignment with other founders.", href: "/dashboard/sandbox/synergy-room", icon: Sparkles, color: "amber" },
    ];
  }

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 sm:p-7 shadow-sm text-left relative overflow-hidden">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-border/60">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400 flex items-center gap-2">
            <Activity className="h-3.5 w-3.5" /> High-Velocity Operating Loops
          </p>
          <h3 className="font-display text-lg font-black tracking-tight text-foreground mt-1">
            Quick Execution Shortcuts
          </h3>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
          <Flame className="h-3.5 w-3.5 fill-emerald-500" />
          Strongest signal: {strongestMetric.value} {strongestMetric.label}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className={cn(
              "group flex h-full flex-col justify-between rounded-2xl border bg-card/80 backdrop-blur-md p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-md",
              action.color === "blue" && "border-blue-500/20 hover:border-blue-500/50 hover:bg-blue-500/[0.06]",
              action.color === "violet" && "border-violet-500/20 hover:border-violet-500/50 hover:bg-violet-500/[0.06]",
              action.color === "emerald" && "border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-500/[0.06]",
              action.color === "amber" && "border-amber-500/20 hover:border-amber-500/50 hover:bg-amber-500/[0.06]",
            )}
          >
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-xl border shadow-2xs transition-all duration-300 group-hover:scale-105",
                  action.color === "blue" && "bg-blue-500/15 border-blue-500/30 text-blue-600 dark:text-blue-400",
                  action.color === "violet" && "bg-violet-500/15 border-violet-500/30 text-violet-600 dark:text-violet-400",
                  action.color === "emerald" && "bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
                  action.color === "amber" && "bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400",
                )}>
                  <action.icon className="h-4 w-4" />
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/60 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-foreground" />
              </div>
              <p className="text-xs font-bold text-foreground leading-tight">{action.label}</p>
              <p className="mt-1.5 text-[11px] font-medium leading-relaxed text-muted-foreground">{action.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
