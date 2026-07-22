"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, Info, AlertTriangle, ShieldCheck, LogOut, Key } from "lucide-react";
import { signOut } from "@/lib/actions/auth.actions";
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

  // API keys state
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

  // Load API keys state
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
    <form onSubmit={handleSubmit} className="space-y-8 text-left">
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-400 flex items-start gap-2.5">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3.5 text-sm text-emerald-400 flex items-start gap-2.5">
          <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" />
          <span>Credentials updated successfully!</span>
        </div>
      )}

      {/* Account Heuristics */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Account Heuristics</h2>
        <p className="mt-1 text-xs text-muted-foreground">Core credentials and ecosystem role constraints.</p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Email</label>
            <input value={userEmail ?? "Not available"} readOnly className={readOnlyInputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Ecosystem Role</label>
            <input value={profile.role} readOnly className={readOnlyInputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Member Since</label>
            <input value={new Date(profile.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} readOnly className={readOnlyInputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Authentication Password</label>
            <div className="flex items-center gap-3">
              <input value="••••••••" readOnly className={readOnlyInputCls} />
              <Link
                href="/forgot-password"
                className="whitespace-nowrap rounded-xl border border-slate-200/80 dark:border-zinc-850 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-zinc-300 transition-colors hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                Reset
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* AI Intelligence Keys */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display flex items-center gap-2">
          <Key className="h-4.5 w-4.5 text-violet-500" />
          AI Developer Credentials
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Configure your personal API keys to unlock real-time Gemini/OpenAI matchmaking and pitch critiques.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                Gemini API Key
                {hasKeys.hasGeminiKey && (
                  <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">Saved</span>
                )}
              </span>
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
                placeholder={hasKeys.hasGeminiKey ? "••••••••••••••••••••••••••••••••" : "AIzaSy..."}
                className={inputCls}
              />
              <button
                type="button"
                onClick={handleTestKey}
                disabled={testingKey || !geminiKeyInput.trim()}
                className="h-11 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-4 text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-45 shrink-0"
              >
                {testingKey ? "Testing..." : "Test Key"}
              </button>
            </div>
            {testResult && (
              <p className={cn(
                "text-[10px] font-bold mt-1.5",
                testResult.success ? "text-emerald-500" : "text-red-500"
              )}>
                {testResult.success ? "✓ API Key works! Safe to save settings." : `✗ Error: ${testResult.error}`}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              OpenAI API Key
              {hasKeys.hasOpenaiKey && (
                <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">Saved</span>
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
                placeholder={hasKeys.hasOpenaiKey ? "••••••••••••••••••••••••••••••••" : "sk-proj-..."}
                className={inputCls}
              />
              <button
                type="button"
                onClick={handleTestOpenaiKey}
                disabled={testingOpenaiKey || !openaiKeyInput.trim()}
                className="h-11 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-4 text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-45 shrink-0"
              >
                {testingOpenaiKey ? "Testing..." : "Test Key"}
              </button>
            </div>
            {openaiTestResult && (
              <p className={cn(
                "text-[10px] font-bold mt-1.5",
                openaiTestResult.success ? "text-emerald-500" : "text-red-500"
              )}>
                {openaiTestResult.success ? "✓ API Key works! Safe to save settings." : `✗ Error: ${openaiTestResult.error}`}
              </p>
            )}
          </div>
        </div>
        <p className="mt-4 text-[10px] font-black text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
          <Info className="h-4 w-4 text-violet-500 shrink-0" />
          Keys are stored securely using Supabase RLS and are never shared or readable by other users. Leave blank to keep existing keys.
        </p>
      </section>

      {/* Form Submission Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/10 px-8 py-3 text-xs font-black uppercase tracking-wider disabled:opacity-50 transition-colors"
        >
          {loading ? "Saving..." : "Save Credentials"}
        </button>
        <button
          type="button"
          onClick={() => signOut()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/85 dark:border-zinc-850 px-6 py-3 text-xs font-black uppercase tracking-wider text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </form>
  );
}

const inputCls = cn(
  "w-full rounded-xl border border-slate-200 bg-background/85 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground",
  "focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all font-medium"
);

const readOnlyInputCls = cn(
  "w-full rounded-xl border border-slate-100 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-950/40 px-4 py-2.5 text-sm text-muted-foreground cursor-default",
  "focus:outline-none font-medium"
);
