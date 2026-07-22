import type { Metadata } from "next";
import { MessageSquare } from "lucide-react";

export const metadata: Metadata = { title: "Messages | StartupSync" };

export default function MessagesPage() {
  return (
    <div className="hidden md:flex h-full w-full items-center justify-center p-6">
      <div className="max-w-sm w-full p-8 text-center space-y-4 rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 bg-white/50 dark:bg-zinc-900/30 backdrop-blur-2xl shadow-sm">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
          <MessageSquare className="h-8 w-8" />
        </div>
        
        <div>
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Your Messages</h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 leading-relaxed font-medium">
            Select a conversation from the sidebar to start chatting.
          </p>
        </div>
      </div>
    </div>
  );
}
