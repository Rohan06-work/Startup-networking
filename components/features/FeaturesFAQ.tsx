"use client";

import React from "react";
import { HelpCircle } from "lucide-react";
import { FAQS } from "./features-data";

export function FeaturesFAQ() {
  return (
    <section className="mb-24 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-50/80 dark:bg-violet-950/40 px-3.5 py-1.5 text-xs font-extrabold text-violet-700 dark:text-violet-400 uppercase tracking-widest">
          Clear Answers
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-3">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="space-y-4">
        {FAQS.map((faq, idx) => (
          <div key={idx} className="rounded-2xl border border-border/60 bg-card/80 p-6 backdrop-blur-md">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
              <HelpCircle className="h-4 w-4 text-blue-500 shrink-0" />
              <span>{faq.q}</span>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground font-semibold leading-relaxed pl-6">
              {faq.a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
