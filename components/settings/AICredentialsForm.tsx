"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Info, AlertTriangle, ShieldCheck, Key } from "lucide-react";
import { getUserKeysState, saveUserKeys, type UserKeysState, validateGeminiApiKey, validateOpenAiApiKey } from "@/lib/actions/key.actions";
import { cn } from "@/lib/utils/helpers";
import type { FounderWithDetails } from "@/types/app.types";

export function AICredentialsForm({
  profile,
  userEmail,
}: {
  profile: FounderWithDetails;
  userEmail?: string | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const [hasKeys, setHasKeys] = useState<UserKeysState>({ hasGeminiKey: false, hasOpenaiKey: false });
  const [testingKey, setTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; error: string | null } | null>(null);
  const [geminiKeyInput, setGeminiKeyInput] = useState("");

  const [testingOpenaiKey, setTestingOpenaiKey] = useState(false);
  const [openaiTestResult, setOpenaiTestResult] = useState<{ success: boolean; error: string | null } | null>(null);
  const [openaiKeyInput, setOpenaiKeyInput] = useState("");

  const handleTestKey = async () => {
    if (!geminiKeyInput.trim()) return;
    setTestingKey(true);
    setTestResult(null);
    try {
      const res = await validateGeminiApiKey(geminiKeyInput.trim());
      setTestResult(res);
    } catch (e: any) {
      setTestResult({ success: false, error: e.message || "Failed to test key" });
    } finally {
      setTestingKey(false);
    }
  };

  const handleTestOpenaiKey = async () => {
    if (!openaiKeyInput.trim()) return;
    setTestingOpenaiKey(true);
    setOpenaiTestResult(null);
    try {
      const res = await validateOpenAiApiKey(openaiKeyInput.trim());
      setOpenaiTestResult(res);
    } catch (e: any) {
      setOpenaiTestResult({ success: false, error: e.message || "Failed to test key" });
    } finally {
      setTestingOpenaiKey(false);
    }
  };

  useEffect(() => {
    getUserKeysState().then((res: any) => {
      if (res.data) setHasKeys(res.data);
    });
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);
    const fd = new FormData(e.currentTarget);

    const keysRes = await saveUserKeys(fd);
    setLoading(false);
    if (keysRes.error) {
      setError(keysRes.error);
      return;
    }
    if (keysRes.data) {
      setHasKeys(keysRes.data);
      setGeminiKeyInput("");
      setOpenaiKeyInput("");
    }
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      {error && (
        <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div role="status" className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Credentials updated.</span>
        </div>
      )}

      {/* Account Overview */}
      <section className="rounded-2xl border border-border/70 bg-card p-6">
        <h2 className="text-sm font-semibold text-foreground">Account credentials</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Core sign-in details and role assignment.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Email</label>
            <input value={userEmail ?? "Not available"} readOnly className={readOnlyInputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Role</label>
            <input value={profile.role} readOnly className={cn(readOnlyInputCls, "capitalize")} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Member since</label>
            <input value={new Date(profile.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} readOnly className={readOnlyInputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Password</label>
            <div className="flex items-center gap-2">
              <input value="••••••••••••" readOnly className={readOnlyInputCls} />
              <Link
                href="/forgot-password"
                className="whitespace-nowrap rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                Reset
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* AI Keys */}
      <section className="rounded-2xl border border-border/70 bg-card p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <Key className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Bring your own AI keys</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Optional personal Gemini or OpenAI API keys for matchmaking and pitch critiques.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center justify-between">
              <span>Gemini API Key</span>
              {hasKeys.hasGeminiKey && (
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Saved</span>
              )}
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                name="gemini_api_key"
                value={geminiKeyInput}
                onChange={(e) => {
                  setGeminiKeyInput(e.target.value);
                  setTestResult(null);
                }}
                placeholder={hasKeys.hasGeminiKey ? "••••••••••••" : "AIzaSy..."}
                className={inputCls}
              />
              <button
                type="button"
                onClick={handleTestKey}
                disabled={testingKey || !geminiKeyInput.trim()}
                className="h-10 rounded-xl border border-border bg-background px-3.5 text-xs font-medium hover:bg-muted transition-colors disabled:opacity-45 shrink-0"
              >
                {testingKey ? "Testing…" : "Test"}
              </button>
            </div>
            {testResult && (
              <p className={cn("text-[11px] font-medium mt-1", testResult.success ? "text-emerald-600" : "text-red-500")}>
                {testResult.success ? "Key verified. Ready to save." : testResult.error}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center justify-between">
              <span>OpenAI API Key</span>
              {hasKeys.hasOpenaiKey && (
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Saved</span>
              )}
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                name="openai_api_key"
                value={openaiKeyInput}
                onChange={(e) => {
                  setOpenaiKeyInput(e.target.value);
                  setOpenaiTestResult(null);
                }}
                placeholder={hasKeys.hasOpenaiKey ? "••••••••••••" : "sk-proj-..."}
                className={inputCls}
              />
              <button
                type="button"
                onClick={handleTestOpenaiKey}
                disabled={testingOpenaiKey || !openaiKeyInput.trim()}
                className="h-10 rounded-xl border border-border bg-background px-3.5 text-xs font-medium hover:bg-muted transition-colors disabled:opacity-45 shrink-0"
              >
                {testingOpenaiKey ? "Testing…" : "Test"}
              </button>
            </div>
            {openaiTestResult && (
              <p className={cn("text-[11px] font-medium mt-1", openaiTestResult.success ? "text-emerald-600" : "text-red-500")}>
                {openaiTestResult.success ? "Key verified. Ready to save." : openaiTestResult.error}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-4">
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 max-w-md">
            <Info className="h-3.5 w-3.5 shrink-0" />
            Protected by row-level security. Leave fields empty to keep existing keys.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-foreground text-background dark:bg-white dark:text-black px-5 py-2 text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {loading ? "Saving…" : "Save keys"}
          </button>
        </div>
      </section>
    </form>
  );
}

const inputCls = cn(
  "h-10 w-full rounded-xl border border-border bg-background px-3.5 text-xs text-foreground placeholder:text-muted-foreground/70",
  "focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors font-medium",
);

const readOnlyInputCls = cn(
  "h-10 w-full rounded-xl border border-border/60 bg-muted/40 px-3.5 text-xs text-muted-foreground cursor-default",
  "focus:outline-none font-medium",
);
