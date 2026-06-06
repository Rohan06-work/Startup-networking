"use client";

import { motion } from "framer-motion";

export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="flex flex-col items-center gap-4 p-8 rounded-3xl glass-panel"
      >
        <div className="relative flex h-16 w-16 items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-4 border-white/10 border-t-brand-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-400 to-emerald-400 blur-sm"
          />
        </div>
        <p className="text-sm font-medium text-muted-foreground animate-pulse">
          Loading...
        </p>
      </motion.div>
    </div>
  );
}
