import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getOwnedStartups, getRoadmapItems } from "@/lib/queries/growth.queries";
import { RoadmapForm } from "./roadmap-form";
import {
  Activity,
  ArrowUpRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Filter,
  Gauge,
  ListChecks,
  Lock,
  Rocket,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";

function statusClass(status: string) {
  if (status === "done") return "text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400";
  if (status === "in_progress") return "text-blue-600 bg-blue-500/10 border-blue-500/20 dark:text-blue-300";
  if (status === "blocked") return "text-rose-600 bg-rose-500/10 border-rose-500/20 dark:text-rose-400";
  return "text-muted-foreground bg-muted/40 border-border";
}

function getDaysUntil(targetDate?: string | null) {
  if (!targetDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function getPrioritySignal(item: any) {
  const text = `${item.title || ""} ${item.description || ""}`.toLowerCase();
  const daysUntil = getDaysUntil(item.target_date);
  let score = 48;
  const reasons: string[] = [];

  if (item.status === "blocked") {
    score += 24;
    reasons.push("Blocked milestone needs human attention before the queue can move.");
  }
  if (item.status === "in_progress") {
    score += 18;
    reasons.push("Already in motion, so progress compounds faster with a clear next step.");
  }
  if (item.status === "done") {
    score = 34;
    reasons.push("Completed item should be mined for a build log, proof point, or launch update.");
  }

  if (daysUntil !== null) {
    if (daysUntil < 0) {
      score += 18;
      reasons.push("Target date has passed, which makes this a stale execution risk.");
    } else if (daysUntil <= 7) {
      score += 16;
      reasons.push("Due inside 7 days, ideal for a priority shortlist-style sprint.");
    } else if (daysUntil <= 21) {
      score += 8;
      reasons.push("Near-term milestone with enough room to unblock dependencies.");
    }
  }

  const highIntentSignals = ["launch", "revenue", "customer", "hiring", "fundraising", "match", "intro", "pipeline", "ship"];
  const matchedSignals = highIntentSignals.filter((signal) => text.includes(signal));
  if (matchedSignals.length > 0) {
    score += Math.min(18, matchedSignals.length * 6);
    reasons.push(`High-intent signals detected: ${matchedSignals.slice(0, 3).join(", ")}.`);
  }

  if (text.length > 180) {
    score += 6;
    reasons.push("Rich context improves matching, review, and delegation quality.");
  } else if (item.status !== "done") {
    reasons.push("Add sharper success criteria to improve the AI brief quality.");
  }

  const normalizedScore = Math.max(0, Math.min(98, score));
  const label = normalizedScore >= 82 ? "Priority shortlist" : normalizedScore >= 66 ? "High fit" : normalizedScore >= 48 ? "Needs clarity" : "Archive signal";
  const nextAction =
    item.status === "blocked"
      ? "Unblock owner"
      : item.status === "done"
        ? "Publish proof"
        : normalizedScore >= 82
          ? "Sprint now"
          : normalizedScore >= 66
            ? "Review next"
            : "Tighten brief";

  return {
    daysUntil,
    label,
    nextAction,
    reasons: reasons.slice(0, 3),
    score: normalizedScore,
  };
}

function formatTarget(daysUntil: number | null, targetDate?: string | null) {
  if (!targetDate) return "No target";
  if (daysUntil === null) return "No target";
  if (daysUntil < 0) return `${Math.abs(daysUntil)}d overdue`;
  if (daysUntil === 0) return "Due today";
  if (daysUntil === 1) return "Due tomorrow";
  return `Due in ${daysUntil}d`;
}

export default async function RoadmapPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [items, startups] = await Promise.all([
    getRoadmapItems(user.id, 1, 50),
    getOwnedStartups(user.id),
  ]);

  const enrichedItems = items
    .map((item: any) => ({ ...item, signal: getPrioritySignal(item) }))
    .sort((a: any, b: any) => b.signal.score - a.signal.score);

  const activeItems = enrichedItems.filter((item: any) => item.status !== "done").length;
  const blockedItems = enrichedItems.filter((item: any) => item.status === "blocked").length;
  const priorityItems = enrichedItems.filter((item: any) => item.signal.score >= 82 && item.status !== "done").length;
  const avgPriority =
    enrichedItems.length > 0
      ? Math.round(enrichedItems.reduce((sum: number, item: any) => sum + item.signal.score, 0) / enrichedItems.length)
      : 0;
  const topItem = enrichedItems.find((item: any) => item.status !== "done") || enrichedItems[0];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8 animate-rise-in text-left">
      <header className="premium-glass-card relative mb-8 overflow-hidden rounded-[2rem] p-6 sm:p-8">
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-blue-500/[0.05] blur-[90px]" />
        <div className="absolute -bottom-16 left-8 h-56 w-56 rounded-full bg-emerald-500/[0.05] blur-[80px]" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
              <Bot className="h-4 w-4" />
              Priority intelligence
            </span>
            <h1 className="mt-4 font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl">
              Startup Roadmap
            </h1>
            <p className="mt-3 max-w-2xl text-sm font-semibold leading-relaxed text-muted-foreground">
              A Cutshort-inspired execution queue for founders: rank work by fit, urgency, and context so your team sees the best next moves first.
            </p>
          </div>
          <div className="grid min-w-full grid-cols-2 gap-3 sm:min-w-[420px]">
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Priority avg</p>
              <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{avgPriority}%</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Active queue</p>
              <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{activeItems}</p>
            </div>
          </div>
        </div>
      </header>

      <RoadmapForm startups={startups as any[]} />

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        {[
          { label: "Shortlisted now", value: priorityItems, icon: Zap, tone: "text-emerald-600 dark:text-emerald-400" },
          { label: "Blocked risks", value: blockedItems, icon: Lock, tone: "text-rose-600 dark:text-rose-400" },
          { label: "Review SLA", value: "24h", icon: Clock3, tone: "text-blue-600 dark:text-blue-400" },
          { label: "Signal model", value: "Live", icon: Gauge, tone: "text-amber-600 dark:text-amber-400" },
        ].map((metric) => (
          <div key={metric.label} className="rounded-2xl border border-border/70 bg-card/75 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{metric.label}</p>
              <metric.icon className={`h-4 w-4 ${metric.tone}`} />
            </div>
            <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{metric.value}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_0.9fr]">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-black tracking-tight text-slate-900 dark:text-white">
                Priority shortlist
              </h2>
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                Ranked by urgency, traction language, blocked status, and brief quality.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border/70 bg-card/70 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <Filter className="h-3.5 w-3.5" />
              Best first
            </span>
          </div>

          {enrichedItems.map((item: any) => (
            <article key={item.id} className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-5 backdrop-blur-xl transition-all hover:border-blue-500/25 hover:bg-card">
              <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-500/[0.035] blur-3xl transition-transform group-hover:scale-125" />
              <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${statusClass(item.status)}`}>
                      {item.status.replace("_", " ")}
                    </span>
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      {item.signal.label}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-black tracking-tight text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                  {item.startup?.name || "Unknown startup"}
                    <span className="text-border">/</span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {formatTarget(item.signal.daysUntil, item.target_date)}
                    </span>
                </p>
              </div>
                <div className="flex items-center gap-3 sm:min-w-44 sm:justify-end">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted sm:w-28 sm:flex-none">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 via-emerald-500 to-amber-500"
                      style={{ width: `${item.signal.score}%` }}
                    />
                  </div>
                  <span className="text-xl font-black text-slate-900 dark:text-white">{item.signal.score}%</span>
                </div>
            </div>
            {item.description && (
                <p className="relative z-10 mt-4 text-sm font-medium leading-relaxed text-muted-foreground">{item.description}</p>
              )}
              <div className="relative z-10 mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
                <div className="grid gap-2">
                  {item.signal.reasons.map((reason: string) => (
                    <div key={reason} className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-slate-600 dark:text-zinc-300">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-500" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
                <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-border/70 bg-background/70 px-3 py-2 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-zinc-200">
                  {item.signal.nextAction}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </article>
          ))}
          {enrichedItems.length === 0 && (
            <div className="premium-glass-card rounded-[2rem] p-8 text-center">
              <ListChecks className="mx-auto h-8 w-8 text-blue-500" />
              <h2 className="mt-4 font-display text-xl font-black text-slate-900 dark:text-white">No roadmap items yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm font-medium text-muted-foreground">
                Add your first milestone and StartupSync will start ranking the queue by urgency, signal quality, and execution risk.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="premium-glass-card rounded-[2rem] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-500/10 p-2.5 text-emerald-600 dark:text-emerald-400">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Best next move</p>
                <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">
                  {topItem ? topItem.signal.nextAction : "Add milestone"}
                </h2>
              </div>
            </div>
            {topItem ? (
              <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4">
                <p className="text-sm font-black text-slate-900 dark:text-white">{topItem.title}</p>
                <p className="mt-2 text-xs font-semibold leading-relaxed text-muted-foreground">
                  {topItem.signal.reasons[0] || "This is currently the highest-signal roadmap item."}
                </p>
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/75 p-5 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-blue-500" />
              <h2 className="font-display text-base font-black text-slate-900 dark:text-white">What was borrowed</h2>
            </div>
            <div className="mt-4 space-y-3">
              {[
                "Priority shortlist instead of a flat backlog",
                "Explainable fit reasons beside every item",
                "Fast review SLA to keep momentum visible",
                "Privacy-first signal language without spammy outreach",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-5">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="font-display text-base font-black text-slate-900 dark:text-white">Automation cue</h2>
            </div>
            <p className="mt-3 text-xs font-semibold leading-relaxed text-muted-foreground">
              Items with launch, revenue, hiring, customer, match, intro, or pipeline language are promoted because they map directly to founder outcomes.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
