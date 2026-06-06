"use client";

import Link from "next/link";
import { useState } from "react";
import { signInWithGitHub, signInWithGoogle, signUp } from "@/lib/actions/auth.actions";
import { Zap, Eye, EyeOff } from "lucide-react";

const ROLES = [
  { value: "founder", label: "Founder", desc: "I'm building a startup" },
  { value: "candidate", label: "Builder", desc: "Looking for roles" },
  { value: "investor", label: "Investor", desc: "Looking to invest" },
];

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await signUp(formData);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSuccess(true);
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
        <Link href="/login" className="inline-block mt-4">
          <button className="h-10 rounded-xl border border-border bg-card px-6 text-xs font-bold hover:bg-muted/70 transition-colors">
            Return to Sign In
          </button>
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

        <button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-2xl bg-blue-600 text-xs font-bold text-white shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)] transition-all duration-300 hover:bg-blue-700 hover:scale-[1.01] disabled:opacity-50 mt-3"
        >
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/80" />
        </div>
        <div className="relative flex justify-center text-2xs uppercase">
          <span className="bg-card px-2.5 font-bold text-muted-foreground">Or continue with</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value="/dashboard" />
          <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 px-4 text-xs font-bold text-foreground hover:bg-muted/70 transition-all duration-300 hover:scale-[1.02]">
            <svg className="h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
            Google
          </button>
        </form>
        <form action={signInWithGitHub}>
          <input type="hidden" name="next" value="/dashboard" />
          <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 px-4 text-xs font-bold text-foreground hover:bg-muted/70 transition-all duration-300 hover:scale-[1.02]">
            <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
            GitHub
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-muted-foreground mt-6">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

