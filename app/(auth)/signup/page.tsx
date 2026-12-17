"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signUp } from "@/lib/actions/auth.actions";
import { createClient } from "@/lib/supabase/client";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { Zap, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authHref, safeReturnTo } from "@/lib/routes/safe-redirect";

const ROLES = [
  { value: "founder", label: "Founder", desc: "I'm building a startup" },
  { value: "candidate", label: "Builder", desc: "Looking for roles" },
  { value: "investor", label: "Investor", desc: "Looking to invest" },
];

function SignupFormContent() {
  const searchParams = useSearchParams();
  const next = safeReturnTo(searchParams.get("next"), "/dashboard");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const result = await signUp(formData);
      if (result.error) {
        if (result.error.toLowerCase().includes("fetch failed")) {
          const supabase = createClient();
          const { error: browserError } = await supabase.auth.signUp({
            email: String(formData.get("email") || ""),
            password: String(formData.get("password") || ""),
            options: {
              data: {
                full_name: String(formData.get("full_name") || ""),
                username: String(formData.get("username") || ""),
                role: String(formData.get("role") || "founder"),
              },
            },
          });
          setLoading(false);
          if (browserError) {
            setError(browserError.message);
            return;
          }
          setSuccess(true);
          return;
        }
        setLoading(false);
        setError(result.error);
        return;
      }
      setLoading(false);
      setSuccess(true);
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : "Unable to create account right now.");
    }
  }

  if (success) {
    return (
      <div className="space-y-6 text-center py-8 animate-fade-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20 shadow-sm relative">
          <Zap className="h-7 w-7 text-blue-500 fill-blue-500/10 signal-pulse" />
        </div>
        <div>
          <h2 className="text-2xl font-black font-display tracking-tight text-slate-950 dark:text-white">Check your email</h2>
          <p className="mt-2 text-xs font-semibold text-muted-foreground leading-relaxed">
            We sent a confirmation link to your inbox. <br />
            Click it to activate your account.
          </p>
        </div>
        <Link href={authHref("login", next !== "/dashboard" ? next : null)} className="inline-block mt-4">
          <Button variant="outline" className="h-10 rounded-xl px-6 text-xs font-bold">
            Return to Sign In
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <div>
        <h1 className="text-3xl font-black font-display tracking-tight text-slate-950 dark:text-white">
          Join the <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">ecosystem</span>
        </h1>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">
          Create your account and start connecting today.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-xs font-semibold text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="full_name" className="text-xs font-bold text-slate-800 dark:text-slate-200 ml-1">Full Name</label>
            <input
              id="full_name"
              name="full_name"
              required
              placeholder="Jane Doe"
              className="field-surface h-11 w-full px-4 text-xs placeholder:text-muted-foreground/60 focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="username" className="text-xs font-bold text-slate-800 dark:text-slate-200 ml-1">Username</label>
            <input
              id="username"
              name="username"
              required
              placeholder="janedoe"
              className="field-surface h-11 w-full px-4 text-xs placeholder:text-muted-foreground/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-bold text-slate-800 dark:text-slate-200 ml-1">Email Address</label>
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

        <div className="space-y-1.5 relative">
          <label htmlFor="password" className="text-xs font-bold text-slate-800 dark:text-slate-200 ml-1">Password</label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="••••••••"
              className="field-surface h-11 w-full pl-4 pr-12 text-xs placeholder:text-muted-foreground/60 focus:outline-none"
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/80 hover:text-foreground transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200 ml-1">I am a…</label>
          <div className="grid grid-cols-3 gap-2.5">
            {ROLES.map((r) => (
              <label key={r.value} className="group cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  required
                  className="peer sr-only"
                  defaultChecked={r.value === "founder"}
                />
                <div className="h-full rounded-2xl border border-border bg-card/40 p-3 text-center transition-all duration-300 peer-checked:border-blue-500/50 peer-checked:bg-blue-500/[0.04] hover:border-blue-500/30">
                  <p className="text-xs font-bold text-slate-900 dark:text-white transition-colors group-hover:text-blue-500">{r.label}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground leading-snug font-semibold">{r.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          variant="default"
          className="h-11 w-full rounded-2xl text-xs font-bold mt-3 shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)]"
        >
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/80" />
        </div>
        <div className="relative flex justify-center text-2xs uppercase">
          <span className="bg-card px-2.5 font-bold text-muted-foreground">Or continue with</span>
        </div>
      </div>

      <OAuthButtons nextPath={next} onError={setError} />

      <p className="text-center text-xs text-muted-foreground mt-6">
        Already have an account?{" "}
        <Link href={authHref("login", next !== "/dashboard" ? next : null)} className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted/40" />}>
      <SignupFormContent />
    </Suspense>
  );
}

