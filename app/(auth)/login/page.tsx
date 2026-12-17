"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { signIn } from "@/lib/actions/auth.actions";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { authHref, safeReturnTo } from "@/lib/routes/safe-redirect";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeReturnTo(searchParams.get("next"), "/dashboard");
  const authCallbackError = searchParams.get("error") === "auth"
    ? "Authentication could not be completed. Please try signing in again."
    : null;

  const [error, setError] = useState<string | null>(authCallbackError);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    try {
      const result = await signIn(formData);
      if (result?.error) {
        // Fallback to browser Supabase client if the server runtime cannot reach Supabase directly
        if (result.error.toLowerCase().includes("fetch failed")) {
          const supabase = createClient();
          const { error: browserError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (browserError) {
            setError(browserError.message);
            setLoading(false);
            return;
          }
          router.replace(next);
          router.refresh();
          return;
        }
        setError(result.error);
        setLoading(false);
      }
    } catch (err) {
      // Fallback if server action transport rejected unexpectedly
      try {
        const supabase = createClient();
        const { error: browserError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (!browserError) {
          router.replace(next);
          router.refresh();
          return;
        }
        setError(browserError.message);
      } catch {
        setError(err instanceof Error ? err.message : "Unable to sign in. Please try again.");
      }
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <div>
        <h2 className="text-3xl font-black font-display tracking-tight text-slate-950 dark:text-white">
          Welcome <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">back</span>
        </h2>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">
          Sign in to continue building your network.
        </p>
      </div>

      <OAuthButtons nextPath={next} onError={setError} />

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/80" />
        </div>
        <div className="relative flex justify-center text-2xs uppercase">
          <span className="bg-card px-2.5 font-bold text-muted-foreground">or</span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <div className="space-y-1.5">
          <label htmlFor="email" className="ml-1 text-xs font-bold text-slate-800 dark:text-slate-200">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@startup.com"
            className="field-surface h-11 w-full px-4 text-xs placeholder:text-muted-foreground/60 focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="ml-1 text-xs font-bold text-slate-800 dark:text-slate-200">
              Password
            </label>
            <Link href="/forgot-password" className="text-2xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="field-surface h-11 w-full pl-4 pr-12 text-xs placeholder:text-muted-foreground/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/80 hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <Button
          type="submit"
          disabled={loading}
          variant="default"
          className="w-full rounded-2xl h-11 text-xs font-bold mt-2 shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)]"
        >
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-xs text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href={authHref("signup", next !== "/dashboard" ? next : null)} className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-muted/40" />}>
      <LoginFormContent />
    </Suspense>
  );
}
