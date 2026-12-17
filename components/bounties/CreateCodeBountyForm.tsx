"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Sparkles, Coins, Code, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createBounty } from "@/lib/actions/bounty.actions";
import { cn } from "@/lib/utils/helpers";

interface StartupOption {
  id: string;
  company_name: string;
}

const COMMON_SKILLS = [
  "Next.js",
  "React",
  "TypeScript",
  "Python",
  "AI/ML",
  "Rust",
  "Supabase",
  "Tailwind CSS",
  "Postgres",
  "Docker",
  "Solidity",
];

export function CreateCodeBountyForm({ myStartups }: { myStartups: StartupOption[] }) {
  const router = useRouter();
  const [startupId, setStartupId] = useState(myStartups[0]?.id || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [rewardAmount, setRewardAmount] = useState(500);
  const [deadlineDays, setDeadlineDays] = useState(14);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(["TypeScript", "Next.js"]);
  const [customSkill, setCustomSkill] = useState("");

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && customSkill.trim()) {
      e.preventDefault();
      if (!selectedSkills.includes(customSkill.trim())) {
        setSelectedSkills((prev) => [...prev, customSkill.trim()]);
      }
      setCustomSkill("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError("Please fill in both a title and description for this bounty challenge.");
      return;
    }

    setError(null);
    startTransition(async () => {
      const deadline = new Date(Date.now() + deadlineDays * 24 * 60 * 60 * 1000).toISOString();
      const res = await createBounty({
        startup_id: startupId || undefined,
        title: title.trim(),
        description: description.trim(),
        reward_amount: Number(rewardAmount) || 500,
        reward_currency: "USD",
        deadline,
        skills: selectedSkills,
        status: "open",
      });

      if (res.error) {
        setError(res.error);
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push("/dashboard/bounties");
          router.refresh();
        }, 1200);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm font-medium">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          <span>Bounty published successfully! Redirecting to arena...</span>
        </div>
      )}

      {/* Startup selector */}
      {myStartups.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Sponsoring Startup
          </label>
          <select
            value={startupId}
            onChange={(e) => setStartupId(e.target.value)}
            className="w-full h-12 px-4 rounded-2xl bg-card border border-border/80 text-foreground font-medium text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {myStartups.map((s) => (
              <option key={s.id} value={s.id}>
                {s.company_name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Title */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Challenge Title
        </label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Implement WebSocket Collaborative Canvas Sync"
          className="h-12 rounded-2xl bg-card border-border/80 text-foreground text-sm font-medium"
          required
        />
      </div>

      {/* Description & Requirements */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Problem Statement & PR Criteria
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          placeholder="Describe the engineering challenge, expected inputs/outputs, unit testing requirements, and PR merge criteria..."
          className="w-full p-4 rounded-2xl bg-card border border-border/80 text-foreground text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
          required
        />
      </div>

      {/* Reward & Timeline Grid */}
      <div className="grid sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Coins className="h-3.5 w-3.5 text-amber-500" />
            Reward Amount (USD)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">$</span>
            <Input
              type="number"
              min={50}
              step={25}
              value={rewardAmount}
              onChange={(e) => setRewardAmount(Number(e.target.value))}
              className="h-12 pl-8 rounded-2xl bg-card border-border/80 text-foreground text-sm font-bold"
              required
            />
          </div>
          <span className="text-[11px] text-muted-foreground">
            Pledged milestone reward backed by PR acceptance criteria
          </span>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-blue-500" />
            Duration (Days to Solve)
          </label>
          <Input
            type="number"
            min={1}
            max={60}
            value={deadlineDays}
            onChange={(e) => setDeadlineDays(Number(e.target.value))}
            className="h-12 rounded-2xl bg-card border-border/80 text-foreground text-sm font-bold"
            required
          />
          <span className="text-[11px] text-muted-foreground">
            Bounty will auto-close when deadline passes or when PR is merged
          </span>
        </div>
      </div>

      {/* Skills tags */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Code className="h-3.5 w-3.5 text-indigo-500" />
          Required Skills & Tech Stack
        </label>
        <div className="flex flex-wrap gap-2">
          {COMMON_SKILLS.map((skill) => {
            const isSelected = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border",
                  isSelected
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-card border-border/80 text-muted-foreground hover:text-foreground hover:border-blue-400"
                )}
              >
                {skill}
              </button>
            );
          })}
        </div>
        <div className="pt-2">
          <Input
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            onKeyDown={addCustomSkill}
            placeholder="Type custom skill and press Enter..."
            className="h-10 rounded-xl bg-card border-border/80 text-sm"
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-4 flex items-center justify-between border-t border-border/70">
        <Link href="/dashboard/bounties">
          <Button type="button" variant="ghost" className="rounded-xl font-bold">
            Cancel
          </Button>
        </Link>
        <Button
          type="submit"
          disabled={isPending}
          className="h-12 px-8 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-blue-500/25 flex items-center gap-2"
        >
          {isPending ? (
            <span>Publishing...</span>
          ) : (
            <>
              <ShieldCheck className="h-5 w-5" />
              <span>Publish Bounty to Arena</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
