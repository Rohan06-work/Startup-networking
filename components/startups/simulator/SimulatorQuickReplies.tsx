import { Sparkles } from "lucide-react";
import type { SyndicateMember } from "@/lib/data/pitch-simulator.data";

interface SimulatorQuickRepliesProps {
  activeAgent: SyndicateMember;
  quickReplies: string[];
  onSelectChip: (chip: string) => void;
}

export function SimulatorQuickReplies({
  activeAgent,
  quickReplies,
  onSelectChip,
}: SimulatorQuickRepliesProps) {
  return (
    <div className="px-4 pb-2 sm:px-5 text-left">
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-violet-500" /> Starter Responses ({activeAgent.focus})
        </p>
        <span className="text-[9px] text-muted-foreground">Click to insert</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {quickReplies.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onSelectChip(chip)}
            className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 border border-border/60 text-slate-600 dark:text-zinc-400 hover:bg-violet-100 dark:hover:bg-violet-950/40 hover:border-violet-300 hover:text-violet-700 dark:hover:text-violet-300 transition-all text-left cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
