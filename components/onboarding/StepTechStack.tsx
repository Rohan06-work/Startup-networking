"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface StepTechStackProps {
  selectedTags: string[];
  toggleTag: (tag: string) => void;
  stackPresets: string[];
  isFounder: boolean;
  formData: {
    startup_name: string;
    startup_tagline: string;
  };
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepTechStack({
  selectedTags,
  toggleTag,
  stackPresets,
  isFounder,
  formData,
  onChange,
  onBack,
  onNext,
}: StepTechStackProps) {
  return (
    <motion.div
      key="step3"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div className="text-left">
        <h2 className="text-2xl font-bold text-foreground mb-1">Select your stack & expertise</h2>
        <p className="text-xs text-zinc-400 font-semibold">Click elements to map your professional toolbox.</p>
      </div>

      {/* Interactive Tag Cloud */}
      <div className="flex flex-wrap gap-2.5 max-h-[220px] overflow-y-auto pr-1 py-1 custom-scrollbar">
        {stackPresets.map((tag) => {
          const isSelected = selectedTags.includes(tag);
          return (
            <motion.button
              key={tag}
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => toggleTag(tag)}
              className={`rounded-full px-4.5 py-2.5 text-xs font-extrabold transition-all border ${
                isSelected
                  ? "bg-blue-500/15 border-blue-500 text-blue-600 dark:text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                  : "bg-card/80 dark:bg-zinc-900 border-border/80 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              {tag}
            </motion.button>
          );
        })}
      </div>

      {/* Role Specific Founder Details Section */}
      {isFounder && (
        <div className="space-y-4 text-left border-t border-border/80 pt-5 mt-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Startup Details</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] text-zinc-500 font-bold">Startup Name (Optional)</label>
              <Input
                name="startup_name"
                value={formData.startup_name}
                onChange={onChange}
                placeholder="DocuGPT"
                className="h-11 rounded-lg border-border/80 bg-card/80 dark:bg-card/40 text-xs font-semibold"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] text-zinc-500 font-bold">Startup Tagline</label>
              <Input
                name="startup_tagline"
                value={formData.startup_tagline}
                onChange={onChange}
                placeholder="AI workspace for docs"
                className="h-11 rounded-lg border-border/80 bg-card/80 dark:bg-card/40 text-xs font-semibold"
              />
            </div>
          </div>
        </div>
      )}

      <div className="pt-6 flex justify-between">
        <Button variant="ghost" onClick={onBack} className="text-zinc-500 hover:text-foreground px-0 font-bold">
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button
          onClick={onNext}
          className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md"
        >
          Next: Work Style <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
