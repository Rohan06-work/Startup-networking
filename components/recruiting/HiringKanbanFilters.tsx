import { Briefcase, ShieldCheck, Zap, Rocket, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface HiringKanbanFiltersProps {
  activeJobs: any[];
  selectedJobId: string;
  onSelectJobId: (id: string) => void;
  trustThreshold: number;
  onToggleTrustThreshold: () => void;
  noticeFilter: string;
  onToggleNoticeFilter: () => void;
  startupExpFilter: string;
  onToggleStartupExpFilter: () => void;
  startups: any[];
  activeStartupId: string;
  onSelectStartupId: (id: string) => void;
  isScoutOpen: boolean;
  onToggleScout: () => void;
}

export function HiringKanbanFilters({
  activeJobs,
  selectedJobId,
  onSelectJobId,
  trustThreshold,
  onToggleTrustThreshold,
  noticeFilter,
  onToggleNoticeFilter,
  startupExpFilter,
  onToggleStartupExpFilter,
  startups,
  activeStartupId,
  onSelectStartupId,
  isScoutOpen,
  onToggleScout,
}: HiringKanbanFiltersProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          onClick={() => onSelectJobId("all")}
          className={cn(
            "px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer",
            selectedJobId === "all"
              ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20"
              : "bg-white/50 dark:bg-card/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-indigo-500/50"
          )}
        >
          All Roles
        </button>
        {activeJobs.map((job) => (
          <button
            key={job.id}
            onClick={() => onSelectJobId(job.id)}
            className={cn(
              "flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer",
              selectedJobId === job.id
                ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20"
                : "bg-white/50 dark:bg-card/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-indigo-500/50"
            )}
          >
            <Briefcase className="h-3.5 w-3.5" />
            {job.title}
          </button>
        ))}

        {/* Cutshort High-Signal Filter Pills */}
        <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-zinc-800">
          <button
            onClick={onToggleTrustThreshold}
            className={cn(
              "px-3 py-2 rounded-xl text-[11px] font-black transition-all border flex items-center gap-1.5 cursor-pointer",
              trustThreshold === 750
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-2xs"
                : "bg-white/50 dark:bg-card/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-emerald-500/50"
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            &gt;750 Trust Only
          </button>

          <button
            onClick={onToggleNoticeFilter}
            className={cn(
              "px-3 py-2 rounded-xl text-[11px] font-black transition-all border flex items-center gap-1.5 cursor-pointer",
              noticeFilter === "immediate"
                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 shadow-2xs"
                : "bg-white/50 dark:bg-card/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-blue-500/50"
            )}
          >
            <Zap className="h-3 w-3 text-blue-500" />
            ⚡ Immediate (0d)
          </button>

          <button
            onClick={onToggleStartupExpFilter}
            className={cn(
              "px-3 py-2 rounded-xl text-[11px] font-black transition-all border flex items-center gap-1.5 cursor-pointer",
              startupExpFilter === "founder_early"
                ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30 shadow-2xs"
                : "bg-white/50 dark:bg-card/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-purple-500/50"
            )}
          >
            <Rocket className="h-3 w-3 text-purple-500" />
            Founder / Early Emp
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 md:self-end">
        {startups.length > 1 && (
          <select
            value={activeStartupId}
            onChange={(e) => onSelectStartupId(e.target.value)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-card/50 text-slate-700 dark:text-zinc-300 cursor-pointer"
          >
            {startups.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        )}

        <button
          onClick={onToggleScout}
          className={cn(
            "flex h-11 items-center gap-2 px-5 rounded-xl text-xs font-bold transition-all border cursor-pointer",
            isScoutOpen
              ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-600 dark:text-indigo-400"
              : "bg-white/50 dark:bg-card/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-indigo-500"
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          AI Scout Sourcing
        </button>
      </div>
    </div>
  );
}
