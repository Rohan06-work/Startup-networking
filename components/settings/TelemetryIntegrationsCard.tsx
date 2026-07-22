"use client";

import React, { useState, useEffect, useTransition } from "react";
import { GitBranch, CreditCard, Trello, Figma, Activity, CheckCircle, AlertTriangle, RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveTelemetryIntegrations, syncTelemetry, getTelemetryIntegrations } from "@/lib/actions/growth.actions";

export function TelemetryIntegrationsCard() {
  const [github, setGithub] = useState("");
  const [linear, setLinear] = useState("");
  const [stripe, setStripe] = useState("");
  const [figma, setFigma] = useState("");
  const [posthog, setPosthog] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [simType, setSimType] = useState<string | null>(null);
  const [simSuccessMsg, setSimSuccessMsg] = useState<string | null>(null);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    async function load() {
      try {
        const data = (await getTelemetryIntegrations()) as any;
        if (data) {
          setGithub(data.github_repo || "");
          setLinear(data.linear_project_id || "");
          setStripe(data.stripe_account_id || "");
          setFigma(data.figma_file_id || "");
          setPosthog(data.posthog_project_id || "");
          setIsActive(data.is_active);
        }
      } catch (err) {
        console.error("Failed to load telemetry integrations:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);

    const formData = new FormData();
    formData.append("github_repo", github);
    formData.append("linear_project_id", linear);
    formData.append("stripe_account_id", stripe);
    formData.append("figma_file_id", figma);
    formData.append("posthog_project_id", posthog);
    formData.append("is_active", isActive ? "true" : "false");

    startTransition(async () => {
      const res = await saveTelemetryIntegrations(formData);
      if (res.error) {
        setSaveError(res.error);
      } else {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    });
  };

  const handleSimulate = async (type: "github" | "stripe" | "linear" | "figma") => {
    setSimType(type);
    setSimSuccessMsg(null);

    let metrics = {};
    if (type === "github") {
      metrics = { githubCommitsCount: 5 };
    } else if (type === "linear") {
      metrics = { linearTicketsCompleted: 3 };
    } else if (type === "stripe") {
      metrics = { stripeRevenueUsd: 250, revenueGrowthRate: 15 };
    } else if (type === "figma") {
      metrics = { figmaScreenshotsCount: 2 };
    }

    try {
      const res = await syncTelemetry(type, metrics);
      if (res.error) {
        setSaveError(res.error);
      } else {
        setSimSuccessMsg(`Successfully simulated ${type} telemetry event! Reputation score recalculated.`);
        setTimeout(() => setSimSuccessMsg(null), 5000);
      }
    } catch (err: any) {
      setSaveError(err.message || "Simulation failed");
    } finally {
      setSimType(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-[2rem] border border-border bg-card p-8 flex items-center justify-center h-48">
        <RefreshCw className="h-6 w-6 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Configuration Card */}
      <div className="rounded-[2.5rem] premium-glass-card p-6 sm:p-8 shadow-xl text-left border border-white/20 dark:border-white/10">
        <div className="flex items-center gap-3 border-b border-slate-200/60 dark:border-zinc-800/60 pb-4 mb-6">
          <GitBranch className="h-6 w-6 text-blue-500" />
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-wider font-display">
              Telemetry Integrations Ledger
            </h2>
            <p className="text-xs font-bold text-muted-foreground uppercase mt-0.5">
              Connect dev tooling to automate your social build feed updates
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-950/40 rounded-2xl border border-border/80">
            <div>
              <p className="text-xs font-black text-slate-800 dark:text-zinc-200">Enable Telemetry Stream</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase mt-0.5">
                Automatically fetch project updates in background
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-200 dark:bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
                <GitBranch className="h-3.5 w-3.5 text-violet-500" /> GitHub Repository
              </label>
              <Input
                placeholder="e.g. facebook/react"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                className="h-11 rounded-xl bg-white/50 dark:bg-white/5 font-semibold text-xs"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
                <Trello className="h-3.5 w-3.5 text-sky-500" /> Linear Project ID
              </label>
              <Input
                placeholder="e.g. PRJ-102"
                value={linear}
                onChange={(e) => setLinear(e.target.value)}
                className="h-11 rounded-xl bg-white/50 dark:bg-white/5 font-semibold text-xs"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
                <CreditCard className="h-3.5 w-3.5 text-emerald-500" /> Stripe Account ID
              </label>
              <Input
                placeholder="e.g. acct_1029384"
                value={stripe}
                onChange={(e) => setStripe(e.target.value)}
                className="h-11 rounded-xl bg-white/50 dark:bg-white/5 font-semibold text-xs"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
                <Figma className="h-3.5 w-3.5 text-orange-500" /> Figma File ID
              </label>
              <Input
                placeholder="e.g. fig_901823"
                value={figma}
                onChange={(e) => setFigma(e.target.value)}
                className="h-11 rounded-xl bg-white/50 dark:bg-white/5 font-semibold text-xs"
              />
            </div>

            <div className="space-y-1.5 text-left sm:col-span-2">
              <label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1.5 px-1">
                <Activity className="h-3.5 w-3.5 text-pink-500" /> PostHog Project ID
              </label>
              <Input
                placeholder="e.g. phg_23984019"
                value={posthog}
                onChange={(e) => setPosthog(e.target.value)}
                className="h-11 rounded-xl bg-white/50 dark:bg-white/5 font-semibold text-xs"
              />
            </div>
          </div>

          {saveError && (
            <div className="rounded-xl border border-rose-250 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-900/35 p-3.5 flex items-start gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
              <p className="text-xs text-rose-800 dark:text-rose-300 font-semibold">{saveError}</p>
            </div>
          )}

          {saveSuccess && (
            <div className="rounded-xl border border-emerald-250 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/35 p-3.5 flex items-start gap-2">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">Integrations settings saved successfully!</p>
            </div>
          )}

          <div className="border-t pt-4 flex justify-end">
            <Button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-2.5 text-xs font-black uppercase tracking-widest text-white shadow-sm flex items-center gap-2"
            >
              {isPending ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Save Telemetry Settings
            </Button>
          </div>
        </form>
      </div>

      {/* Developer Sandbox Panel */}
      <div className="rounded-[2.5rem] premium-glass-card p-6 sm:p-8 shadow-xl text-left relative overflow-hidden border border-white/20 dark:border-white/10">
        <div className="absolute top-0 right-0 p-3.5 bg-violet-500/15 text-violet-600 dark:text-violet-400 border-l border-b border-violet-500/20 rounded-bl-3xl text-[9px] font-black uppercase tracking-widest backdrop-blur-md">
          Developer Sandbox
        </div>

        <div className="flex items-center gap-3 border-b pb-4 mb-6">
          <Activity className="h-6 w-6 text-violet-500" />
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-wider font-display">
              Telemetry Webhook Simulator
            </h2>
            <p className="text-xs font-bold text-muted-foreground uppercase mt-0.5">
              Simulate webhook integrations to test automated feed card and reputation recalculation
            </p>
          </div>
        </div>

        {simSuccessMsg && (
          <div className="rounded-xl border border-violet-250 bg-violet-50 dark:bg-violet-950/20 dark:border-violet-900/35 p-3.5 flex items-start gap-2 mb-5 animate-pulse">
            <CheckCircle className="h-4.5 w-4.5 text-violet-500 shrink-0 mt-0.5" />
            <p className="text-xs text-violet-850 dark:text-violet-300 font-semibold">{simSuccessMsg}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {/* GitHub Simulate */}
          <div className="p-4 bg-slate-50 dark:bg-zinc-950/40 border border-border/80 rounded-2xl flex flex-col justify-between">
            <div>
              <p className="text-xs font-black text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                <GitBranch className="h-4 w-4 text-violet-500" /> GitHub Commits
              </p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">
                Triggers velocity check: Pushes 5 new commits to main repository.
              </p>
            </div>
            <Button
              onClick={() => handleSimulate("github")}
              disabled={simType !== null}
              className="mt-4 w-full rounded-xl bg-violet-600/15 border border-violet-500/30 text-violet-600 hover:bg-violet-600/25 text-[10px] font-black uppercase tracking-wider h-10"
            >
              {simType === "github" ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : "Simulate GitHub Commit Push"}
            </Button>
          </div>

          {/* Linear Simulate */}
          <div className="p-4 bg-slate-50 dark:bg-zinc-950/40 border border-border/80 rounded-2xl flex flex-col justify-between">
            <div>
              <p className="text-xs font-black text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                <Trello className="h-4 w-4 text-sky-500" /> Linear Issues
              </p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">
                Triggers sprints update: Resolves 3 pending development issues.
              </p>
            </div>
            <Button
              onClick={() => handleSimulate("linear")}
              disabled={simType !== null}
              className="mt-4 w-full rounded-xl bg-sky-600/15 border border-sky-500/30 text-sky-600 hover:bg-sky-600/25 text-[10px] font-black uppercase tracking-wider h-10"
            >
              {simType === "linear" ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : "Simulate Linear Ticket Resolve"}
            </Button>
          </div>

          {/* Stripe Simulate */}
          <div className="p-4 bg-slate-50 dark:bg-zinc-950/40 border border-border/80 rounded-2xl flex flex-col justify-between">
            <div>
              <p className="text-xs font-black text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-emerald-500" /> Stripe Invoices
              </p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">
                Triggers Capital subscore: Log +$250 revenue and +15% Growth rate.
              </p>
            </div>
            <Button
              onClick={() => handleSimulate("stripe")}
              disabled={simType !== null}
              className="mt-4 w-full rounded-xl bg-emerald-600/15 border border-emerald-500/30 text-emerald-600 hover:bg-emerald-600/25 text-[10px] font-black uppercase tracking-wider h-10"
            >
              {simType === "stripe" ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : "Simulate Stripe Revenue Webhook"}
            </Button>
          </div>

          {/* Figma Simulate */}
          <div className="p-4 bg-slate-50 dark:bg-zinc-950/40 border border-border/80 rounded-2xl flex flex-col justify-between">
            <div>
              <p className="text-xs font-black text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                <Figma className="h-4 w-4 text-orange-500" /> Figma Design
              </p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">
                Triggers layout sync: Publishes 2 design wireframe frames.
              </p>
            </div>
            <Button
              onClick={() => handleSimulate("figma")}
              disabled={simType !== null}
              className="mt-4 w-full rounded-xl bg-orange-600/15 border border-orange-500/30 text-orange-600 hover:bg-orange-600/25 text-[10px] font-black uppercase tracking-wider h-10"
            >
              {simType === "figma" ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : "Simulate Figma Frame Update"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
