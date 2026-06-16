"use client";

import { Check, Zap, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface PaywallModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  featureRequested?: string;
}

export function PaywallModal({
  open,
  onOpenChange,
  title = "Unlock Premium Capabilities",
  description = "You have hit the trial limit for the free Builder tier. Upgrade now to get unlimited access and launch your startup.",
  featureRequested,
}: PaywallModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/75 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            onClick={() => onOpenChange(false)}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-955 p-8 text-center text-white shadow-2xl z-10"
          >
            <button
              onClick={() => onOpenChange(false)}
              className="absolute top-5 right-5 p-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-all"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Glow Effects */}
            <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-blue-500/10 via-transparent to-transparent pointer-events-none" />
            <div className="absolute -top-12 -left-12 w-36 h-36 bg-blue-500/10 blur-3xl rounded-full pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 mb-6">
                <Zap className="h-8 w-8 text-white animate-pulse" />
              </div>

              {featureRequested && (
                <span className="mb-3 inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-blue-400">
                  <Sparkles className="h-3 w-3" /> {featureRequested}
                </span>
              )}

              <h3 className="text-2xl font-black tracking-tight mb-2">
                {title}
              </h3>
              
              <p className="text-zinc-400 text-xs font-semibold mb-6 leading-relaxed max-w-sm">
                {description}
              </p>

              <div className="w-full space-y-3 mb-8 text-left">
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="h-3 w-3 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-200">Unlimited Messaging & Intro pitches</p>
                    <p className="text-xs text-zinc-400">No limits on building high-trust partnerships.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="h-3 w-3 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-200">Full Access to AI Co-founder Tools</p>
                    <p className="text-xs text-zinc-400">Unlimited candidate compatibility searches & pitches.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="h-3 w-3 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-200">Unlimited Active Job Listings</p>
                    <p className="text-xs text-zinc-400">Publish roles and find candidate blueprints directly.</p>
                  </div>
                </div>
              </div>

              <div className="w-full flex flex-col gap-3">
                <Link href="/checkout?plan=founder" className="w-full">
                  <Button className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-blue-500/20">
                    Upgrade to Founder ($49/mo)
                  </Button>
                </Link>
                
                <Link href="/pricing" className="w-full">
                  <Button variant="ghost" className="w-full h-12 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] text-zinc-300 hover:text-white font-bold">
                    View All Plans
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
