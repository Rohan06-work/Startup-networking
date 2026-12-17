"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, ChevronDown, MessageCircle, Search } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

const FAQS = [
  {
    question: "How is StartupSync different from LinkedIn or generic job boards?",
    answer:
      "StartupSync is purpose-built for the startup ecosystem — not for enterprise recruiters. Every job listing requires transparent compensation and equity bands upfront. Founder profiles include real traction signals and velocity logs, not just polished descriptions. You're connecting with people who are actively building, not passively browsing.",
    category: "platform",
  },
  {
    question: "What are Founder Velocity Logs?",
    answer:
      "Velocity logs are short, incremental milestone updates published directly by founders — shipped commits, closed Linear tickets, MRR updates, design previews. This creates a public execution trail that proves real builder momentum before you intro, apply, or invest. It's a living proof-of-work system.",
    category: "features",
  },
  {
    question: "How does the Double Opt-In Warm Intro system work?",
    answer:
      "Instead of cold outreach, both parties must opt-in before any direct message thread opens. Connectors can post introduction requests or offer intro bounties for high-value connections. This guarantees every conversation is high-intent and eliminates spam, ghosting, and wasted time.",
    category: "features",
  },
  {
    question: "Is StartupSync free for early-stage builders?",
    answer:
      "Yes. Setting up a builder profile, exploring the ecosystem map, posting milestones on the launchpad, and searching for jobs with transparent equity is entirely free. Premium tiers unlock AI matching priority, advanced analytics, and investor discovery tools.",
    category: "pricing",
  },
  {
    question: "How does the AI Match Engine work?",
    answer:
      "The Synergy Engine analyzes your startup stage, traction signals, team composition, and declared goals to surface the most relevant co-founders, hires, investors, and resources at precisely the right moment. It continuously learns from your ecosystem interactions to sharpen its recommendations.",
    category: "features",
  },
  {
    question: "Can investors use StartupSync to find deals?",
    answer:
      "Absolutely. Investors get access to real-time founder velocity scores, traction dashboards, and filterable startup directories by stage, sector, and momentum. Warm introductions happen through the opt-in system, meaning you only see founders who want to connect with investors at your profile level.",
    category: "platform",
  },
  {
    question: "How is compensation and equity data verified?",
    answer:
      "Startups who post jobs must commit to displayed ranges. We cross-reference reported ranges against stage benchmarks and flag outliers. Our community also surfaces inconsistencies through a reporting mechanism, keeping the data ecosystem honest and useful for everyone.",
    category: "platform",
  },
  {
    question: "What happens after I post my startup on the Launchpad?",
    answer:
      "Your startup gets indexed in our live directory, becomes discoverable by our network of investors, potential hires, and potential co-founders, and gets featured in the weekly ecosystem digest. Startups with high velocity scores surface at the top of category feeds automatically.",
    category: "features",
  },
];

const categories = [
  { key: "all", label: "All Questions" },
  { key: "platform", label: "Platform" },
  { key: "features", label: "Features" },
  { key: "pricing", label: "Pricing" },
];

export function FaqAccordion() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");

  const filteredFaqs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return FAQS.filter((f) => {
      const catMatch = activeCategory === "all" || f.category === activeCategory;
      const textMatch =
        !normalized ||
        f.question.toLowerCase().includes(normalized) ||
        f.answer.toLowerCase().includes(normalized);
      return catMatch && textMatch;
    });
  }, [activeCategory, query]);

  return (
    <section
      id="faq"
      className="py-20 relative text-left scroll-mt-24"
      aria-labelledby="faq-heading"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/40 via-transparent to-transparent dark:from-indigo-950/15 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-400/20 to-transparent" />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-10">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-display">
            <HelpCircle className="h-3.5 w-3.5" /> F.A.Q.
          </span>
          <h2
            id="faq-heading"
            className="font-display text-gradient text-3xl font-black tracking-tight sm:text-4xl text-slate-900 dark:text-white"
          >
            Common questions answered
          </h2>
          <p className="mt-3 text-xs text-muted-foreground font-semibold max-w-lg mx-auto">
            Everything you need to know about transparency, velocity logs, and matchmaking.
          </p>
        </div>

        {/* Search + Category filter pills */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.key);
                  setActiveIndex(null);
                }}
                aria-pressed={activeCategory === cat.key}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition-all duration-200 border",
                  activeCategory === cat.key
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/20"
                    : "border-border/70 text-muted-foreground bg-card/70 hover:border-indigo-400/40 hover:text-indigo-600 dark:hover:text-indigo-400",
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              placeholder="Filter questions..."
              aria-label="Filter frequently asked questions"
              className="w-full rounded-full border border-border/80 bg-card/80 pl-8 pr-3.5 py-1.5 text-xs font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
        </div>

        {/* FAQ items */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredFaqs.map((faq, idx) => {
              const isOpen = activeIndex === idx;
              return (
                <motion.div
                  key={faq.question}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "rounded-2xl border transition-all duration-300 overflow-hidden",
                    isOpen
                      ? "border-indigo-500/30 bg-indigo-500/[0.02] shadow-[0_12px_30px_-20px_rgba(99,102,241,0.15)]"
                      : "border-border/80 bg-card/75 hover:border-indigo-500/20 hover:shadow-sm",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-5 flex items-start justify-between gap-4 text-left focus:outline-none group"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-bold text-slate-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-relaxed">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform duration-300 shrink-0 mt-0.5",
                        isOpen && "transform rotate-180 text-indigo-500",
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
                        <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed font-medium border-t border-border/40 pt-4">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredFaqs.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border/70 bg-card/50 p-6 text-center text-xs font-semibold text-muted-foreground">
              No questions matched &ldquo;{query}&rdquo;.{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("all");
                }}
                className="text-indigo-600 dark:text-indigo-400 font-bold underline"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        <div className="mt-10 flex items-center justify-center gap-3 rounded-2xl border border-border/60 bg-card/60 p-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-foreground">Still have questions?</p>
            <p className="text-xs text-muted-foreground font-medium">
              Our team replies within 24 hours.{" "}
              <a
                href="mailto:hello@startupsync.com"
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
              >
                hello@startupsync.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
