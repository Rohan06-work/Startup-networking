import {
  Bot,
  User,
  Volume2,
  Lightbulb,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { SYNDICATE_MEMBERS, type ChatMessage, type SyndicateMember } from "@/lib/data/pitch-simulator.data";
import { QUALITY_CONFIG, TypingDots } from "./simulator-types";

interface SimulatorChatListProps {
  chat: ChatMessage[];
  activeAgent: SyndicateMember;
  isPending: boolean;
  speakingIndex: number | null;
  expandedTip: number | null;
  onToggleTip: (idx: number) => void;
  onSpeak: (text: string, agentId?: string, idx?: number) => void;
  error: string | null;
  chatBottomRef: React.RefObject<HTMLDivElement | null>;
}

export function SimulatorChatList({
  chat,
  activeAgent,
  isPending,
  speakingIndex,
  expandedTip,
  onToggleTip,
  onSpeak,
  error,
  chatBottomRef,
}: SimulatorChatListProps) {
  return (
    <div className="flex-1 overflow-y-auto space-y-4 p-4 sm:p-5 custom-scrollbar min-h-[320px] max-h-[420px]">
      {chat.map((msg, idx) => {
        const isVc = msg.role === "vc";
        const partner = SYNDICATE_MEMBERS.find((m) => m.id === msg.agentId);
        const name = msg.agentName || partner?.name || "VC Partner";
        const avatar = msg.agentAvatar || partner?.avatar;
        const role = msg.agentRole || partner?.role || "Investor";
        const sentiment = msg.sentiment || "skeptical";
        const quality = msg.answerQuality;
        const tipVisible = expandedTip === idx;

        return (
          <div
            key={idx}
            className={cn(
              "flex items-start gap-3 max-w-[88%] msg-in",
              isVc ? "" : "ml-auto flex-row-reverse"
            )}
          >
            {/* Avatar */}
            <div
              className={cn(
                "h-8 w-8 rounded-full flex items-center justify-center shrink-0 border overflow-hidden shadow-sm",
                isVc
                  ? sentiment === "bullish"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600"
                    : sentiment === "bearish"
                      ? "border-rose-500 bg-rose-500/10 text-rose-600"
                      : "border-amber-500 bg-amber-500/10 text-amber-600"
                  : "bg-gradient-to-br from-blue-500 to-indigo-600 border-blue-600 text-white"
              )}
            >
              {isVc && avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt={name}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const p = e.currentTarget.parentElement;
                    if (p) p.innerText = name.charAt(0);
                  }}
                />
              ) : isVc ? (
                <Bot className="h-4 w-4" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </div>

            <div className="space-y-1 flex-1 min-w-0">
              {/* VC meta row */}
              {isVc && (
                <div className="flex items-center gap-2 px-1 flex-wrap">
                  <span className="text-xs font-black text-slate-800 dark:text-zinc-200">{name}</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{role}</span>
                  <span
                    className={cn(
                      "text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border leading-none",
                      sentiment === "bullish"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        : sentiment === "bearish"
                          ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                          : "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {sentiment}
                  </span>
                  {/* Audio replay button */}
                  <button
                    type="button"
                    onClick={() => onSpeak(msg.content, msg.agentId, idx)}
                    className="p-1 rounded-md text-muted-foreground hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/40 transition-colors ml-auto cursor-pointer"
                    title={speakingIndex === idx ? "Stop speaking" : "Listen to question"}
                  >
                    <Volume2 className={cn("h-3.5 w-3.5", speakingIndex === idx && "text-violet-600 animate-pulse")} />
                  </button>
                </div>
              )}

              {/* Founder answer quality badge */}
              {!isVc && quality && (() => {
                const cfg = QUALITY_CONFIG[quality];
                const Icon = cfg.icon;
                return (
                  <div className="flex justify-end px-1">
                    <span className={cn("flex items-center gap-1 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border", cfg.bg, cfg.color)}>
                      <Icon className="h-2.5 w-2.5" /> {cfg.label}
                    </span>
                  </div>
                );
              })()}

              {/* Message bubble */}
              <div
                className={cn(
                  "rounded-[1.3rem] px-4 py-3 text-xs font-semibold leading-relaxed shadow-sm",
                  isVc
                    ? "bg-white dark:bg-zinc-950 border border-border/70 text-slate-800 dark:text-zinc-200 rounded-tl-none"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-blue-500/10 shadow-lg"
                )}
              >
                {msg.content}
              </div>

              {/* Coaching tip — collapsible */}
              {isVc && msg.coachingTip && (
                <button
                  onClick={() => onToggleTip(idx)}
                  className="flex items-center gap-1.5 text-[9px] font-black text-violet-600 dark:text-violet-400 px-2 hover:underline transition-opacity opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <Lightbulb className="h-3 w-3" />
                  {tipVisible ? "Hide coaching tip" : "Show coaching tip"}
                  <ChevronDown className={cn("h-3 w-3 transition-transform", tipVisible && "rotate-180")} />
                </button>
              )}
              {isVc && msg.coachingTip && tipVisible && (
                <div className="rounded-xl border border-violet-200 dark:border-violet-900/40 bg-violet-50/80 dark:bg-violet-950/20 px-3 py-2 text-[10px] font-semibold text-violet-800 dark:text-violet-300 leading-relaxed msg-in">
                  {msg.coachingTip}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Typing indicator */}
      {isPending && (
        <div className="flex items-start gap-3 max-w-[85%] msg-in">
          <div className="h-8 w-8 rounded-full bg-violet-100 border border-violet-200 dark:bg-violet-950/40 dark:border-violet-900 flex items-center justify-center text-violet-600 shrink-0">
            <Bot className="h-4 w-4 animate-pulse" />
          </div>
          <div className="space-y-1 flex-1">
            <span className="text-[9px] font-black text-muted-foreground px-1 uppercase tracking-widest animate-pulse">
              {activeAgent.name} is evaluating...
            </span>
            <div className="rounded-[1.3rem] rounded-tl-none px-4 py-3 bg-white dark:bg-zinc-950 border border-border/70 flex items-center gap-2 shadow-sm w-fit">
              <TypingDots />
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900/30 p-3.5 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-xs text-red-800 dark:text-red-300 font-semibold">{error}</p>
        </div>
      )}

      <div ref={chatBottomRef} />
    </div>
  );
}
