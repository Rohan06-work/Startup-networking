import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SyndicateMember } from "@/lib/data/pitch-simulator.data";

interface PartnerDetailModalProps {
  selectedPartner: SyndicateMember | null;
  onClose: () => void;
}

export function PartnerDetailModal({ selectedPartner, onClose }: PartnerDetailModalProps) {
  if (!selectedPartner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-zinc-950 p-6 shadow-2xl space-y-5 text-left">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-2xl overflow-hidden border-2 border-violet-500/30 bg-slate-100 dark:bg-zinc-800">
              <img src={selectedPartner.avatar} alt={selectedPartner.name} className="h-full w-full object-cover" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">{selectedPartner.name}</h3>
              <p className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider">
                {selectedPartner.role} • {selectedPartner.focus}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-muted-foreground hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <p className="font-bold text-muted-foreground uppercase tracking-widest text-[9px]">Investor Persona & Tone</p>
            <p className="mt-1 text-slate-800 dark:text-zinc-200 leading-relaxed font-medium">{selectedPartner.tone}</p>
          </div>

          <div>
            <p className="font-bold text-muted-foreground uppercase tracking-widest text-[9px]">What Wins Them Over (Praise Signals)</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {selectedPartner.praiseSignals.map((signal) => (
                <span key={signal} className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                  ✓ {signal}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="font-bold text-muted-foreground uppercase tracking-widest text-[9px]">Trigger Keywords</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {selectedPartner.triggerKeywords.slice(0, 8).map((kw) => (
                <span key={kw} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-[10px] font-semibold">
                  #{kw}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="font-bold text-muted-foreground uppercase tracking-widest text-[9px]">Sample Syndicate Question</p>
            <div className="mt-1 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-border/60 text-slate-700 dark:text-zinc-300 italic">
              &ldquo;{selectedPartner.questionPool[0]?.text}&rdquo;
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="button"
            size="sm"
            onClick={onClose}
            className="rounded-xl px-5 font-bold text-xs cursor-pointer"
          >
            Close Rubric
          </Button>
        </div>
      </div>
    </div>
  );
}
