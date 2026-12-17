"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlignLeft, MapPin, Linkedin, Twitter, ChevronLeft, ChevronRight } from "lucide-react";

interface StepProfileDetailsProps {
  formData: {
    bio: string;
    location: string;
    linkedin_url: string;
    twitter_handle: string;
  };
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  submitting: boolean;
  onBack: () => void;
  onNext: () => void;
}

export function StepProfileDetails({
  formData,
  onChange,
  submitting,
  onBack,
  onNext,
}: StepProfileDetailsProps) {
  return (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div className="text-left">
        <h2 className="text-2xl font-bold text-foreground mb-1">Tell us about yourself</h2>
        <p className="text-xs text-zinc-400 font-semibold">These details improve matching, but none of them block access.</p>
      </div>

      <div className="space-y-4 text-left">
        <div className="space-y-2">
          <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Bio (Optional)</label>
          <div className="relative group">
            <AlignLeft className="absolute left-4 top-4 h-5 w-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
            <textarea
              name="bio"
              value={formData.bio}
              onChange={onChange}
              placeholder="I'm a full-stack engineer who loves building in public with React, Supabase, and AI integrations..."
              className="w-full min-h-[120px] rounded-2xl border border-border/80 bg-card/80 dark:bg-card/40 pl-12 pr-4 py-3 text-sm text-foreground placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 resize-none transition-all font-semibold"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Location (Optional)</label>
          <div className="relative group">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
            <Input
              name="location"
              value={formData.location}
              onChange={onChange}
              placeholder="San Francisco, CA"
              className="w-full h-12 rounded-xl border border-border/80 bg-card/80 dark:bg-card/40 pl-12 pr-4 text-sm text-foreground placeholder:text-zinc-600 focus-visible:ring-blue-500/10 focus-visible:border-blue-500/50 transition-all font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">LinkedIn (Optional)</label>
            <div className="relative group">
              <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
              <Input
                name="linkedin_url"
                value={formData.linkedin_url}
                onChange={onChange}
                placeholder="https://linkedin.com/in/..."
                className="w-full h-12 rounded-xl border border-border/80 bg-card/80 dark:bg-card/40 pl-12 pr-4 text-xs text-foreground placeholder:text-zinc-600 focus-visible:ring-blue-500/10 focus-visible:border-blue-500/50 transition-all font-semibold"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Twitter (Optional)</label>
            <div className="relative group">
              <Twitter className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
              <Input
                name="twitter_handle"
                value={formData.twitter_handle}
                onChange={onChange}
                placeholder="@username"
                className="w-full h-12 rounded-xl border border-border/80 bg-card/80 dark:bg-card/40 pl-12 pr-4 text-xs text-foreground placeholder:text-zinc-600 focus-visible:ring-blue-500/10 focus-visible:border-blue-500/50 transition-all font-semibold"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 flex justify-between">
        <Button variant="ghost" onClick={onBack} className="text-zinc-500 hover:text-foreground px-0 font-bold">
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button disabled={submitting} onClick={onNext} className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md">
          {submitting ? "Saving..." : "Continue"} <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
