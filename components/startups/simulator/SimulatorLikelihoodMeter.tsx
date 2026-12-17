import { cn } from "@/lib/utils/helpers";
import { getLikelihoodLabel } from "./simulator-types";

interface SimulatorLikelihoodMeterProps {
  investmentLikelihood: number;
}

export function SimulatorLikelihoodMeter({ investmentLikelihood }: SimulatorLikelihoodMeterProps) {
  const { label, color } = getLikelihoodLabel(investmentLikelihood);

  return (
    <div className="px-5 pt-4 pb-2 sm:px-6 border-b border-border/40 text-left">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Investment Likelihood</span>
        <span className={cn("text-[11px] font-black", color)}>
          {investmentLikelihood}% — {label}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            investmentLikelihood >= 75
              ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
              : investmentLikelihood >= 55
                ? "bg-gradient-to-r from-blue-500 to-indigo-400"
                : investmentLikelihood >= 35
                  ? "bg-gradient-to-r from-amber-500 to-amber-400"
                  : "bg-gradient-to-r from-rose-500 to-rose-400"
          )}
          style={{ width: `${investmentLikelihood}%` }}
        />
      </div>
      <div className="flex justify-between mt-0.5">
        {["Bearish", "Skeptical", "Interested", "Bullish"].map((l) => (
          <span key={l} className="text-[8px] font-black text-muted-foreground uppercase tracking-wider">{l}</span>
        ))}
      </div>
    </div>
  );
}
