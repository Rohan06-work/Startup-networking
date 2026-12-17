import { MessageSquare, Volume2, VolumeX, Copy, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";

interface SimulatorHeaderProps {
  voiceMode: boolean;
  onToggleVoiceMode: () => void;
  onExportTranscript: () => void;
  copiedTranscript: boolean;
  chatLength: number;
  onReset: () => void;
  isResetting: boolean;
  isPending: boolean;
}

export function SimulatorHeader({
  voiceMode,
  onToggleVoiceMode,
  onExportTranscript,
  copiedTranscript,
  chatLength,
  onReset,
  isResetting,
  isPending,
}: SimulatorHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-border/60 px-5 py-4 sm:px-6">
      <div className="flex items-center gap-2.5">
        <div className="h-10 w-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
          <MessageSquare className="h-5 w-5 animate-pulse" />
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
            Local VC Investor Syndicate
          </h3>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-0.5">
            Interactive Pitch Committee · 5 Offline Coaching Agents
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {/* Voice Mode Toggle */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggleVoiceMode}
          className={cn(
            "h-8 rounded-lg text-[10px] font-black gap-1.5 px-2.5 transition-all border cursor-pointer",
            voiceMode
              ? "bg-violet-600 text-white hover:bg-violet-700 border-violet-500 shadow-md shadow-violet-500/20"
              : "border-border/60 text-muted-foreground hover:text-foreground"
          )}
          title="Toggle spoken audio readout for VC questions"
        >
          {voiceMode ? <Volume2 className="h-3.5 w-3.5 animate-pulse" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{voiceMode ? "Voice ON" : "Voice OFF"}</span>
        </Button>

        {/* Export Transcript */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onExportTranscript}
          disabled={chatLength === 0}
          className="h-8 rounded-lg text-[10px] font-black gap-1 px-2.5 text-muted-foreground hover:text-foreground border border-border/60 cursor-pointer"
          title="Export simulation debrief"
        >
          {copiedTranscript ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{copiedTranscript ? "Copied" : "Debrief"}</span>
        </Button>

        {/* Reset */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onReset}
          disabled={isResetting || isPending}
          className="h-8 rounded-lg text-[10px] font-black gap-1 px-2.5 text-muted-foreground hover:text-foreground border border-border/60 cursor-pointer"
          title="Reset simulation"
        >
          <RotateCcw className={cn("h-3.5 w-3.5", isResetting && "animate-spin")} />
          <span className="hidden sm:inline">Reset</span>
        </Button>

        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 shadow-inner">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="hidden md:inline">Committee</span> Active
        </div>
      </div>
    </div>
  );
}
