import type { Metadata } from "next";
import { Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <div className="hidden md:flex h-full w-full items-center justify-center border border-slate-200/60 dark:border-zinc-800/60 rounded-[2rem] bg-white/40 dark:bg-zinc-900/40 backdrop-blur-3xl shadow-[0_24px_70px_-48px_rgba(15,23,42,0.15)]">
      <div className="text-center max-w-sm px-6">
        <div className="h-16 w-16 bg-slate-100 dark:bg-zinc-800/50 border border-slate-200/50 dark:border-zinc-800 rounded-3xl flex items-center justify-center mx-auto mb-4 text-indigo-600 dark:text-indigo-400">
          <Sparkles className="h-8 w-8 animate-pulse" />
        </div>
        <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">Select a Conversation</h3>
        <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 leading-relaxed">
          Choose a builder or founder from the list to view compatibility scores, run the Smart Synergy Companion, and start messaging.
        </p>
      </div>
    </div>
  );
}
