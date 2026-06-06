"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, signInWithGoogle, signInWithGitHub } from "@/lib/actions/auth.actions";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await signIn(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <div>
        <h2 className="text-3xl font-black font-display tracking-tight text-slate-950 dark:text-white">
          Welcome <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">back</span>
        </h2>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">Sign in to continue building your network.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value={next} />
          <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 px-4 text-xs font-bold text-foreground hover:bg-muted/70 transition-all duration-300 hover:scale-[1.02]">
            <svg className="h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
            Google
          </button>
        </form>

        <form action={signInWithGitHub}>
          <input type="hidden" name="next" value={next} />
          <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 px-4 text-xs font-bold text-foreground hover:bg-muted/70 transition-all duration-300 hover:scale-[1.02]">
            <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
            GitHub
          </button>
        </form>
      </div>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border/80" /></div>
        <div className="relative flex justify-center text-2xs uppercase">
          <span className="bg-card px-2.5 font-bold text-muted-foreground">or</span>
        </div>
      </div>

      {error && <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <div className="space-y-1.5">
          <label htmlFor="email" className="ml-1 text-xs font-bold text-slate-800 dark:text-slate-200">Email address</label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@startup.com" className="field-surface h-11 w-full px-4 text-xs placeholder:text-muted-foreground/60 focus:outline-none" />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="ml-1 text-xs font-bold text-slate-800 dark:text-slate-200">Password</label>
            <Link href="/forgot-password" className="text-2xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input id="password" name="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" placeholder="••••••••" className="field-surface h-11 w-full pl-4 pr-12 text-xs placeholder:text-muted-foreground/60 focus:outline-none" />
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
        <button type="submit" disabled={loading} className="h-11 w-full rounded-2xl bg-blue-600 text-xs font-bold text-white shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)] transition-all duration-300 hover:bg-blue-700 hover:scale-[1.01] disabled:opacity-50 mt-2">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="text-center text-xs text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Sign up</Link>
      </p>
    </div>
  );
}

