"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        setReady(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess("Password updated successfully. You can now sign in.");
    setPassword("");
    setConfirm("");
  }

  return (
    <div className="relative w-full max-w-md mx-auto z-10">
      {/* Ambient orbs */}
      <div className="pointer-events-none absolute -inset-20 overflow-hidden -z-10">
        <div className="absolute -left-[20%] -top-[20%] h-[70%] w-[70%] rounded-full bg-violet-500/20 blur-[80px]" />
        <div className="absolute -right-[20%] bottom-[0%] h-[60%] w-[60%] rounded-full bg-blue-500/20 blur-[80px]" />
      </div>

      <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl shadow-xl p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-display font-black bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent pb-1">Choose new password</h2>
          <p className="mt-2 text-sm text-muted-foreground font-medium">
            Use the reset link from your email, then set a new password here.
          </p>
        </div>

        {!ready && (
          <div className="mb-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-600 dark:text-amber-500">
            Open this page from the email reset link so we can verify your recovery session.
          </div>
        )}
        {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400">{error}</div>}
        {success && <div className="mb-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-black text-foreground">New password</label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-2xl border border-border/50 bg-background/50 px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="confirm" className="text-sm font-black text-foreground">Confirm new password</label>
            <input
              id="confirm"
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat your new password"
              className="w-full rounded-2xl border border-border/50 bg-background/50 px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
            />
          </div>
          <Button 
            type="submit" 
            disabled={loading || !ready} 
            className="w-full rounded-2xl bg-blue-600 py-6 text-sm font-black text-white hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5"
          >
            {loading ? "Updating..." : "Update password"}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm font-medium text-muted-foreground">
          <Link href="/login" className="font-black text-blue-600 hover:text-blue-700 transition-colors">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
