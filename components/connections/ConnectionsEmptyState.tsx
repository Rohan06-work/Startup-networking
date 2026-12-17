import Link from "next/link";
import { Users } from "lucide-react";
import { motion } from "framer-motion";

interface ConnectionsEmptyStateProps {
  activeTab: "connections" | "received" | "sent";
}

export function ConnectionsEmptyState({ activeTab }: ConnectionsEmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-16 px-4 text-center border border-slate-200/50 dark:border-border/60 rounded-3xl bg-white/20 dark:bg-card/80 backdrop-blur-md max-w-md mx-auto"
    >
      <div className="h-16 w-16 bg-blue-500/5 dark:bg-blue-400/5 border border-blue-500/10 dark:border-blue-400/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-500 dark:text-blue-450 shadow-inner">
        <Users className="h-8 w-8 animate-pulse" />
      </div>
      <h3 className="text-base font-black text-slate-900 dark:text-white mb-1">
        {activeTab === "connections"
          ? "No connections found"
          : activeTab === "received"
            ? "No incoming requests"
            : "No sent requests"}
      </h3>
      <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs mx-auto mb-6 leading-relaxed font-semibold">
        {activeTab === "connections"
          ? "Grow your network by visiting the builders page and sending connection requests."
          : activeTab === "received"
            ? "When other founders or builders request to connect, they'll show up here."
            : "Track your outgoing connection requests here. Once accepted, they'll appear in your connections."}
      </p>
      <Link href="/dashboard/founders">
        <button className="h-9 px-5 bg-muted/60 dark:bg-slate-900 dark:bg-white text-foreground dark:text-slate-900 font-bold rounded-xl text-xs hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer">
          Discover Builders
        </button>
      </Link>
    </motion.div>
  );
}
