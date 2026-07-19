import type { Metadata } from "next";
import { Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <div className="hidden md:flex h-full w-full items-center justify-center p-6">
      <div className="premium-glass-card max-w-md w-full p-10 text-center relative overflow-hidden group">
        <div className="card-reflection" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        
        <div className="relative z-10">
          <div className="relative mx-auto mb-6 h-20 w-20 flex items-center justify-center">
            {/* Animated glowing rings */}
            <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
            <div className="absolute inset-2 rounded-full border border-purple-500/30 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
            
            <div className="relative h-full w-full bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/40 border border-white/60 dark:border-white/10 rounded-full flex items-center justify-center shadow-lg backdrop-blur-sm transition-transform duration-500 group-hover:scale-110">
              <Sparkles className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
          
          <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white mb-3">Select a Conversation</h3>
          <p className="text-sm font-semibold text-slate-500 dark:text-zinc-400 leading-relaxed">
            Choose a builder or founder from the list to view compatibility scores, run the Smart Synergy Companion, and start messaging.
          </p>
        </div>
      </div>
    </div>
  );
}
