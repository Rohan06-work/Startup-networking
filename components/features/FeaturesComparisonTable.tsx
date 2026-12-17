"use client";

import React from "react";
import { Check, X } from "lucide-react";
import { COMPARISON_ROWS } from "./features-data";

export function FeaturesComparisonTable() {
  return (
    <section className="mb-24">
      <div className="text-center mb-12">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-50/80 dark:bg-indigo-950/40 px-3.5 py-1.5 text-xs font-extrabold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">
          Transparent Tiers
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-3">
          Compare Plan Capabilities
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground font-semibold mt-1">
          Choose the right features tailored for your current growth stage.
        </p>
      </div>

      <div className="rounded-[2rem] border border-border/60 bg-card/80 backdrop-blur-xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-muted/40">
                <th className="p-5 font-extrabold text-muted-foreground uppercase tracking-wider text-xs w-2/5">
                  Capability
                </th>
                <th className="p-5 font-extrabold text-center w-1/5 text-sm">Builder (Free)</th>
                <th className="p-5 font-extrabold text-center w-1/5 text-blue-600 dark:text-blue-400 text-sm bg-blue-500/5">
                  Founder ($19/mo)
                </th>
                <th className="p-5 font-extrabold text-center w-1/5 text-sm">Recruiter ($79/mo)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {COMPARISON_ROWS.map((row, i) => (
                <tr key={i} className="hover:bg-muted/30 transition-colors">
                  <td className="p-5">
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">{row.name}</div>
                    <div className="text-xs text-muted-foreground font-medium mt-0.5">{row.desc}</div>
                  </td>
                  <td className="p-5 text-center">
                    {row.builder ? (
                      <Check className="h-5 w-5 mx-auto text-emerald-500 stroke-[3]" />
                    ) : (
                      <X className="h-5 w-5 mx-auto text-muted-foreground/40" />
                    )}
                  </td>
                  <td className="p-5 text-center bg-blue-500/5">
                    {row.founder ? (
                      <Check className="h-5 w-5 mx-auto text-blue-600 dark:text-blue-400 stroke-[3]" />
                    ) : (
                      <X className="h-5 w-5 mx-auto text-muted-foreground/40" />
                    )}
                  </td>
                  <td className="p-5 text-center">
                    {row.recruiter ? (
                      <Check className="h-5 w-5 mx-auto text-emerald-500 stroke-[3]" />
                    ) : (
                      <X className="h-5 w-5 mx-auto text-muted-foreground/40" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
