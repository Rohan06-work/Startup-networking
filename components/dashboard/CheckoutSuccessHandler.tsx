"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { upgradeBillingTier } from "@/lib/actions/payment.actions";
import { Check, Zap, Building, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export function CheckoutSuccessHandler() {
  const searchParams = useSearchParams();
  const checkoutSuccess = searchParams.get("checkout_success");
  const plan = searchParams.get("plan");

  const [open, setOpen] = useState(false);
  const [activePlan, setActivePlan] = useState<string | null>(null);

  useEffect(() => {
    if (checkoutSuccess === "true" && plan) {
      upgradeBillingTier(plan).then((res) => {
        if (!res.error) {
          setActivePlan(plan);
          setOpen(true);
        }
      });

      // Clear the query params quietly from the URL without triggering a route transition
      const newUrl = window.location.pathname;
      window.history.replaceState(
        { ...window.history.state, as: newUrl, url: newUrl },
        "",
        newUrl
      );
    }
  }, [checkoutSuccess, plan]);

  if (!open || !activePlan) return null;

  const isFounder = activePlan === "founder";
  const PlanIcon = isFounder ? Zap : Building;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/75 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            onClick={() => setOpen(false)}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] border border-white/10 bg-zinc-955 p-8 text-center text-white shadow-2xl z-10"
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-all"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-36 h-36 bg-indigo-500/25 blur-3xl rounded-full pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center">
              <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-6 relative">
                <PlanIcon className="h-10 w-10 text-white" />
                <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-emerald-500 border-2 border-zinc-955 flex items-center justify-center">
                  <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                </div>
              </div>

              <h3 className="text-3xl font-black tracking-tight mb-2">
                Upgrade Successful! 🎉
              </h3>
              
              <p className="text-zinc-400 text-sm font-semibold mb-6 max-w-xs">
                Welcome to the <span className="text-indigo-400 capitalize font-black">{activePlan}</span> tier. All premium features are now unlocked.
              </p>

              <div className="w-full rounded-2xl border border-white/5 bg-white/[0.02] p-5 mb-8 text-left space-y-4">
                <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest">Features Unlocked</h4>
                
                <div className="space-y-3">
                  {isFounder ? (
                    <>
                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-5 w-5 rounded-full bg-indigo-500/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-indigo-400" />
                        </div>
                        <span className="text-zinc-350 font-medium">Unlimited Job Postings</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-5 w-5 rounded-full bg-indigo-500/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-indigo-400" />
                        </div>
                        <span className="text-zinc-350 font-medium">Unlimited Direct Messages</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-5 w-5 rounded-full bg-indigo-500/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-indigo-400" />
                        </div>
                        <span className="text-zinc-350 font-medium">Build-in-Public Tools Access</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-5 w-5 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-purple-400" />
                        </div>
                        <span className="text-zinc-350 font-medium">AI Candidate Matchmaker</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-5 w-5 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-purple-400" />
                        </div>
                        <span className="text-zinc-350 font-medium">Priority Job Board Boost</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-5 w-5 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-purple-400" />
                        </div>
                        <span className="text-zinc-350 font-medium">Everything in Founder Tier</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <Button
                onClick={() => setOpen(false)}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-500/20"
              >
                Launch Command Center
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
