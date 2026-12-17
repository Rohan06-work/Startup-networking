import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { SYNDICATE_MEMBERS, type SyndicateMember } from "@/lib/data/pitch-simulator.data";

interface SyndicateHudProps {
  partnerSentiments: Record<string, "bullish" | "skeptical" | "bearish">;
  activeAgent: SyndicateMember;
  isPending: boolean;
  onSelectPartner: (member: SyndicateMember) => void;
}

export function SyndicateHud({
  partnerSentiments,
  activeAgent,
  isPending,
  onSelectPartner,
}: SyndicateHudProps) {
  return (
    <div className="grid grid-cols-5 gap-2 bg-slate-50/50 dark:bg-background/80 px-4 pt-3 pb-3 border-b border-border/40">
      {SYNDICATE_MEMBERS.map((member) => {
        const sentiment = partnerSentiments[member.id] || "skeptical";
        const isActive = activeAgent.id === member.id;
        const supportValue = sentiment === "bullish" ? 85 : sentiment === "bearish" ? 15 : 50;

        return (
          <button
            type="button"
            key={member.id}
            onClick={() => onSelectPartner(member)}
            className={cn(
              "flex flex-col items-center text-center p-2 rounded-xl transition-all relative group cursor-pointer border text-left",
              isActive
                ? "bg-white dark:bg-card/90 shadow-md border-violet-500/30 ring-1 ring-violet-500/20"
                : "border-transparent hover:bg-slate-100/50 dark:hover:bg-card/80 dark:bg-card/80"
            )}
            title={`Click to view ${member.name}'s evaluation rubric`}
          >
            <div className="relative">
              {/* Avatar with sentiment ring */}
              <div
                className={cn(
                  "rounded-full p-0.5 transition-all duration-500",
                  isActive && "ring-2 ring-violet-500/40 ring-offset-1 ring-offset-transparent",
                  sentiment === "bullish"
                    ? "bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                    : sentiment === "bearish"
                      ? "bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_0_12px_rgba(244,63,94,0.3)]"
                      : "bg-gradient-to-br from-amber-400 to-amber-600 shadow-[0_0_10px_rgba(245,158,11,0.25)]"
                )}
              >
                <div className="rounded-full bg-card p-0.5">
                  <div className="h-9 w-9 rounded-full overflow-hidden border border-border bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold relative">
                    {member.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const p = e.currentTarget.parentElement;
                          if (p) p.innerText = member.name.charAt(0);
                        }}
                      />
                    ) : (
                      member.name.charAt(0)
                    )}
                  </div>
                </div>
              </div>

              {/* Speaking pulse */}
              {isActive && isPending && (
                <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-violet-500 animate-ping border-2 border-white dark:border-zinc-950" />
              )}

              {/* Sentiment badge */}
              <span
                className={cn(
                  "absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[7px] font-black text-foreground border border-white dark:border-zinc-950 shadow-sm uppercase",
                  sentiment === "bullish" ? "bg-emerald-500" : sentiment === "bearish" ? "bg-rose-500" : "bg-amber-500"
                )}
              >
                {sentiment[0]}
              </span>

              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-52 bg-card dark:bg-background/80 text-foreground text-[10.5px] rounded-xl p-3.5 shadow-2xl border border-border/80 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 text-left leading-relaxed">
                <p className="font-black flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-violet-600 dark:text-violet-400" /> {member.name}
                </p>
                <p className="text-zinc-500 font-bold uppercase tracking-wider text-[8px] mt-0.5">{member.role}</p>
                <p className="mt-2 font-bold text-zinc-400">Focus: <span className="text-zinc-200">{member.focus}</span></p>
                <p className="mt-1 font-bold text-zinc-400">
                  Sentiment:{" "}
                  <span
                    className={cn(
                      "capitalize font-black",
                      sentiment === "bullish"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : sentiment === "bearish"
                          ? "text-rose-400"
                          : "text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {sentiment} ({supportValue}% support)
                  </span>
                </p>
                <p className="mt-2 text-[9px] font-semibold text-zinc-500 border-t border-border/80 pt-2 leading-relaxed">{member.tone}</p>
                <p className="mt-1.5 text-[8px] text-violet-600 dark:text-violet-400 font-bold">Click card for full rubric →</p>
              </div>
            </div>

            {/* Name + support bar */}
            <div className="min-w-0 px-0.5 mt-2 w-full hidden sm:block">
              <p className="text-[9px] font-black truncate text-foreground/90 leading-tight">{member.name.split(" ")[0]}</p>
              <div className="h-0.5 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden mt-1 w-full">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    sentiment === "bullish" ? "bg-emerald-500" : sentiment === "bearish" ? "bg-rose-500" : "bg-amber-500"
                  )}
                  style={{ width: `${supportValue}%` }}
                />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
