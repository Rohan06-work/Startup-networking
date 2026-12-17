import { Sparkles, RotateCcw, CheckCircle2, XCircle, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";
import { SYNDICATE_MEMBERS, type CoachingSession } from "@/lib/data/pitch-simulator.data";
import { getLikelihoodLabel } from "./simulator-types";

interface SessionSummaryProps {
  session: CoachingSession;
  investmentLikelihood: number;
  onReset: () => void;
}

export function SessionSummary({
  session,
  investmentLikelihood,
  onReset,
}: SessionSummaryProps) {
  const { label, color } = getLikelihoodLabel(investmentLikelihood);
  const totalRounds = session.round;
  const unresolvedCount = session.unresolvedObjections.length;

  return (
    <div className="rounded-2xl border border-border/80 bg-white/60 dark:bg-background/80 p-5 space-y-4 backdrop-blur-sm text-left">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500" />
          Session Summary
        </h4>
        <Button
          size="sm"
          variant="outline"
          onClick={onReset}
          className="h-7 rounded-lg text-[10px] font-black gap-1 px-2.5 cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> New Run
        </Button>
      </div>

      {/* Overall verdict */}
      <div className="rounded-xl border border-border/60 bg-slate-50/80 dark:bg-card/50 p-4 text-center space-y-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Committee Verdict</p>
        <p className={cn("text-2xl font-black", color)}>{investmentLikelihood}%</p>
        <p className={cn("text-xs font-bold", color)}>{label}</p>
      </div>

      {/* Per-agent sentiment */}
      <div className="space-y-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Individual Verdicts</p>
        <div className="space-y-1.5">
          {SYNDICATE_MEMBERS.map((m) => {
            const s = session.perAgentSentiment[m.id] || "skeptical";
            const icon = s === "bullish" ? CheckCircle2 : s === "bearish" ? XCircle : Minus;
            const Icon = icon;
            return (
              <div key={m.id} className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">{m.name}</span>
                <span
                  className={cn(
                    "flex items-center gap-1 text-[10px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full border",
                    s === "bullish"
                      ? "text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400"
                      : s === "bearish"
                        ? "text-rose-600 bg-rose-500/10 border-rose-500/20 dark:text-rose-400"
                        : "text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {s}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl border border-border/50 bg-card p-2.5">
          <p className="text-lg font-black text-foreground">{totalRounds}</p>
          <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Rounds</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-2.5">
          <p className="text-lg font-black text-rose-500">{unresolvedCount}</p>
          <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Open Objections</p>
        </div>
      </div>
    </div>
  );
}
