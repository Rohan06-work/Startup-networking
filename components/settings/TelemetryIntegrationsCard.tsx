"use client";

import React, { useState, useEffect, useTransition } from "react";
import { GitBranch, CreditCard, Trello, Figma, Activity, CheckCircle, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveTelemetryIntegrations, getTelemetryIntegrations } from "@/lib/actions/growth.actions";
import { cn } from "@/lib/utils/helpers";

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

  if (loading) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card p-6 space-y-4">
        <div className="h-5 w-44 rounded bg-muted/70 shimmer" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-16 rounded-xl bg-muted/50 shimmer" />
          <div className="h-16 rounded-xl bg-muted/50 shimmer" />
        </div>
      </div>
    );
  }

  const integrationRows = [
    { label: "GitHub Repository", value: github, setter: setGithub, placeholder: "org/repository", icon: GitBranch },
    { label: "Linear Project ID", value: linear, setter: setLinear, placeholder: "PRJ-102", icon: Trello },
    { label: "Stripe Account ID", value: stripe, setter: setStripe, placeholder: "acct_1029384", icon: CreditCard },
    { label: "Figma File ID", value: figma, setter: setFigma, placeholder: "fig_901823", icon: Figma },
    { label: "PostHog Project ID", value: posthog, setter: setPosthog, placeholder: "phg_23984019", icon: Activity },
  ];

  return (
    <div className="space-y-6 text-left">
      <div className="rounded-2xl border border-border/70 bg-card p-6">
        <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4 mb-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Workspace integrations</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Connect developer and revenue tooling to index real proof-of-work in your build log.
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium border",
              isActive
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                : "bg-muted text-muted-foreground border-border",
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", isActive ? "bg-emerald-500" : "bg-muted-foreground")} />
            {isActive ? "Active" : "Paused"}
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-background/60 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-foreground">Enable telemetry stream</p>
              <p className="text-[11px] text-muted-foreground">
                Automatically sync verified activity updates to your build feed
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label="Enable telemetry stream"
              onClick={() => setIsActive((prev) => !prev)}
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                isActive ? "bg-primary" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                  isActive ? "translate-x-4" : "translate-x-0",
                )}
              />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {integrationRows.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={cn("space-y-1.5", idx === integrationRows.length - 1 && "sm:col-span-2")}
                >
                  <label className="text-xs font-medium text-muted-foreground flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                      {item.label}
                    </span>
                    {item.value.trim() && (
                      <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Configured</span>
                    )}
                  </label>
                  <Input
                    placeholder={item.placeholder}
                    value={item.value}
                    onChange={(e) => item.setter(e.target.value)}
                    className="h-10 rounded-xl bg-background text-xs font-medium"
                  />
                </div>
              );
            })}
          </div>

          {saveError && (
            <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {saveSuccess && (
            <div role="status" className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Integration settings saved.</span>
            </div>
          )}

          <div className="border-t border-border/70 pt-4 flex justify-end">
            <Button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-foreground text-background dark:bg-white dark:text-black px-5 py-2 text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {isPending && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
              {isPending ? "Saving…" : "Save integrations"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
