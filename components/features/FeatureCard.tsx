"use client";

import React from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureItem } from "./features-data";

interface FeatureCardProps {
  feature: FeatureItem;
  onPreview: (feature: FeatureItem) => void;
}

export function FeatureCard({ feature, onPreview }: FeatureCardProps) {
  const Icon = feature.icon;

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-[2rem] border border-border/60 bg-card/80 backdrop-blur-xl p-7 transition-all duration-300 ${feature.accentHover} hover:-translate-y-1.5`}
    >
      <div>
        {/* Card Header: Icon & Badge */}
        <div className="flex items-start justify-between mb-5">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm ${feature.accentBg} group-hover:scale-110 transition-transform duration-300`}
          >
            <Icon
              className={`h-6 w-6 ${feature.accentText} group-hover:rotate-6 transition-transform duration-300`}
            />
          </div>

          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold border ${feature.badgeStyle}`}
          >
            {feature.badge}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {feature.title}
        </h3>

        <p className="text-xs sm:text-sm text-muted-foreground font-semibold leading-relaxed mb-6">
          {feature.desc}
        </p>

        {/* Highlight Bullet List */}
        <ul className="space-y-2 mb-6">
          {feature.highlights.map((item, idx) => (
            <li
              key={idx}
              className="flex items-center text-xs font-semibold text-slate-700 dark:text-zinc-300"
            >
              <CheckCircle2 className="h-3.5 w-3.5 mr-2 text-emerald-500 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Card Footer: Metric & Action */}
      <div className="pt-4 border-t border-border/40 flex items-center justify-between mt-auto">
        <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">
          {feature.metrics}
        </span>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPreview(feature)}
          className="h-8 rounded-xl px-3 text-xs font-extrabold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 group/btn"
        >
          <span>Interactive Preview</span>
          <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover/btn:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
}
