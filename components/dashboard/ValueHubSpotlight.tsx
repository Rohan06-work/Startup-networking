"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  ShieldCheck, 
  Cloud, 
  FileText, 
  Rocket, 
  ArrowUpRight, 
  X, 
  CheckCircle2,
  Landmark,
  Zap,
  ExternalLink
} from "lucide-react";
import Link from "next/link";

interface ValueHubSpotlightProps {
  compact?: boolean;
}

const SPOTLIGHT_ITEMS = [
  {
    id: "dpiit",
    title: "DPIIT Startup India Recognition",
    badge: "Government Scheme",
    badgeColor: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    icon: Landmark,
    description: "Official eligibility checklist, tax exemption guide, and registration steps.",
    actionText: "View Checklist",
    href: "https://www.startupindia.gov.in/",
    isExternal: true,
    steps: [
      "Incorporate as a Private Limited Company, LLP, or Registered Partnership.",
      "Ensure entity age is less than 10 years from incorporation.",
      "Verify annual turnover has not exceeded INR 100 Crore in any financial year.",
      "Prepare pitch deck, product demo video link, and writeup on innovation."
    ]
  },
  {
    id: "aws-credits",
    title: "$100k AWS Cloud Credits",
    badge: "Founder Perk",
    badgeColor: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
    icon: Cloud,
    description: "Unlock up to $100,000 in AWS Activate portfolio infrastructure credits.",
    actionText: "Claim Credits",
    href: "https://aws.amazon.com/activate/",
    isExternal: true,
    steps: [
      "Register your startup on Startup India portal or incubator partner.",
      "Apply for AWS Activate Portfolio via partner organization ID.",
      "Configure budget alerts and AWS Cost Explorer.",
      "Schedule a free technical architecture review with AWS Solutions Architect."
    ]
  },
  {
    id: "pitch-validator",
    title: "AI Pitch Deck Teardown",
    badge: "AI Tool",
    badgeColor: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    icon: Sparkles,
    description: "Teardown your slide deck narrative, TAM slides, and ask size using AI.",
    actionText: "Launch Validator",
    href: "/dashboard/pitch-validator",
    isExternal: false,
    steps: [
      "Draft Problem/Solution slide using customer quotes.",
      "Quantify TAM/SAM/SOM using bottom-up calculations.",
      "Illustrate MoM user or revenue traction.",
      "Outline a clear 18-month use-of-funds roadmap."
    ]
  },
  {
    id: "grant-shortlist",
    title: "Non-Dilutive Grant Shortlist",
    badge: "Live Opportunity",
    badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    icon: Rocket,
    description: "NIDHI Prayas (INR 10L), college incubators, and active hackathon prize pools.",
    actionText: "Explore Grants",
    href: "/dashboard/resources",
    isExternal: false,
    steps: [
      "Identify matching industry domain incubators.",
      "Prepare a 2-minute elevator pitch video.",
      "Verify non-dilutive grant eligibility criteria.",
      "Submit application 5 days before closing deadline."
    ]
  }
];

export function ValueHubSpotlight({ compact = false }: ValueHubSpotlightProps) {
  const [selectedItem, setSelectedItem] = useState<typeof SPOTLIGHT_ITEMS[0] | null>(null);

  return (
    <div className="w-full mb-6">
      {/* Spotlight Header Bar */}
      <div className="rounded-3xl border border-white/30 dark:border-white/10 bg-gradient-to-br from-white/70 via-white/40 to-blue-50/30 dark:from-zinc-900/70 dark:via-zinc-900/40 dark:to-indigo-950/20 p-5 sm:p-6 backdrop-blur-3xl shadow-xl relative overflow-hidden text-left">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5 relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 shadow-sm">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="font-display font-black text-slate-900 dark:text-white text-base sm:text-lg tracking-tight flex items-center gap-2">
                Founder Value Hub
                <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Verified Signals
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold mt-0.5">
                Curated government schemes, $100k cloud perks, pitch deck teardowns, and non-dilutive grants.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/resources"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all shrink-0 hover:scale-105 active:scale-95"
          >
            Explore All Resources <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 4 Feature Cards Grid */}
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 relative z-10">
          {SPOTLIGHT_ITEMS.map((item) => {
            const IconComponent = item.icon;

            return (
              <motion.div
                key={item.id}
                whileHover={{ y: -3 }}
                onClick={() => setSelectedItem(item)}
                className="group cursor-pointer rounded-2xl border border-white/50 dark:border-border/80 bg-white/60 dark:bg-background/80 p-4 shadow-sm hover:shadow-xl hover:border-indigo-500/40 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                    <IconComponent className="h-4 w-4 text-indigo-500" />
                  </div>

                  <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 leading-snug mt-1.5 line-clamp-2">
                    {item.description}
                  </p>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-border/60 flex items-center justify-between text-[11px] font-bold text-indigo-600 dark:text-indigo-400 group-hover:underline">
                  <span>{item.actionText}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Modal Drawer for Action Steps */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-3xl max-w-lg w-full p-6 relative shadow-2xl text-left"
            >
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 p-2 rounded-full border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-muted-foreground hover:text-slate-900 dark:hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border mb-3 ${selectedItem.badgeColor}`}>
                {selectedItem.badge}
              </span>

              <h3 className="font-display font-black text-slate-900 dark:text-white text-xl tracking-tight">
                {selectedItem.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-1">
                {selectedItem.description}
              </p>

              <div className="mt-5 space-y-2.5">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground dark:text-zinc-500 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Key Execution Steps
                </h4>
                <div className="space-y-2">
                  {selectedItem.steps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-100 dark:border-border/80 bg-slate-50/60 dark:bg-card/40 text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 font-bold text-[10px]">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-end gap-3">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-foreground transition-colors"
                >
                  Close
                </button>
                {selectedItem.isExternal ? (
                  <a
                    href={selectedItem.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all"
                  >
                    Open Official Site <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={selectedItem.href}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all"
                  >
                    Open Feature <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
