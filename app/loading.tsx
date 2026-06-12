"use client";

import { motion } from "framer-motion";

export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-md">
      {/* Ambient glowing orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[300px] w-[300px] rounded-full bg-blue-500/10 blur-[80px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[200px] w-[200px] rounded-full bg-emerald-500/10 blur-[60px]" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative z-10 flex flex-col items-center gap-6 p-8 rounded-[2rem] bg-card/40 border border-border/50 shadow-2xl backdrop-blur-xl"
      >
        <div className="relative flex h-20 w-20 items-center justify-center">
          {/* Outer spinning ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-4 border-border/50 border-t-blue-500 border-r-emerald-500"
          />
          {/* Inner spinning ring (opposite direction) */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 rounded-full border-4 border-transparent border-t-indigo-500 border-l-violet-500 opacity-70"
          />
          {/* Center glowing pulse */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 blur-sm"
          />
        </div>
        <div className="space-y-1 text-center">
          <p className="text-sm font-bold text-foreground tracking-widest uppercase animate-pulse">
            Loading
          </p>
          <p className="text-xs text-muted-foreground font-medium">
            Preparing your experience...
          </p>
        </div>
      </motion.div>
    </div>
  );
}
