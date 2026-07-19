"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

const FAQS = [
  {
    question: "How is StartupSync different from LinkedIn or generic job boards?",
    answer: "Every startup job on StartupSync is required to list compensation and equity upfront. We eliminate the friction of hidden salaries, allowing operators to align with missions they believe in based on transparent ownership bands."
  },
  {
    question: "What are Founder Velocity Logs?",
    answer: "Velocity logs are short, incremental milestones (e.g., shipped commits, completed Linear tickets, MRR updates) published directly by founders. This creates a public execution trail that proves real builder velocity before you intro or apply."
  },
  {
    question: "How does the Double-Opt-In Warm Intro system work?",
    answer: "Instead of cold spam, connectors post introduction bounties or request warm intros. Both parties must opt-in to open a secure direct message thread, ensuring high-intent, respectful networking."
  },
  {
    question: "Is StartupSync free for early-stage builders?",
    answer: "Yes. Setting up a builder profile, exploring the ecosystem map, posting milestones on the launchpad, and searching for jobs with transparent equity is entirely free for the community."
  }
];

export function FaqAccordion() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <section className="py-20 border-t border-border/50 text-left" aria-labelledby="faq-heading">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-505/10 px-3 py-1.5 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-display">
            <HelpCircle className="h-3.5 w-3.5" /> F.A.Q.
          </span>
          <h2 id="faq-heading" className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl text-slate-900 dark:text-white">
            Common questions answered
          </h2>
          <p className="mt-2 text-xs text-muted-foreground font-semibold">
            Everything you need to know about transparency, velocity logs, and matchmaking.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = activeIndex === idx;
            return (
              <div 
                key={idx}
                className={cn(
                  "rounded-2xl border transition-all duration-300 overflow-hidden",
                  isOpen 
                    ? "border-indigo-500/30 bg-indigo-500/[0.02] shadow-[0_12px_30px_-20px_rgba(99,102,241,0.15)]" 
                    : "border-border/80 bg-card/75 hover:border-indigo-500/20"
                )}
              >
                <button
                  onClick={() => setActiveIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left focus:outline-none"
                >
                  <span className="text-sm font-bold text-slate-900 dark:text-zinc-100 group-hover:text-indigo-500 transition-colors">
                    {faq.question}
                  </span>
                  <ChevronDown 
                    className={cn(
                      "h-4 w-4 text-muted-foreground transition-transform duration-300 shrink-0",
                      isOpen && "transform rotate-180 text-indigo-500"
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-5 text-xs text-muted-foreground leading-relaxed font-semibold border-t border-border/40 pt-4">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
