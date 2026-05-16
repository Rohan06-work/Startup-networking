"use client";

import Link from "next/link";
import { useState } from "react";
import { signInWithGitHub, signInWithGoogle, signUp } from "@/lib/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Zap, Eye, EyeOff } from "lucide-react";

const ROLES = [
  { value: "founder", label: "Founder", desc: "I'm building a startup" },
  { value: "candidate", label: "Builder", desc: "I'm looking for roles" },
  { value: "investor", label: "Investor", desc: "I'm looking to invest" },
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
      <div className="space-y-6 text-center py-12 animate-fade-in">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[2rem] bg-primary/10 text-primary shadow-xl shadow-primary/5">
          <Zap className="h-10 w-10 fill-primary" />
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Check your email</h2>
          <p className="mt-3 text-muted-foreground">
            We sent a confirmation link to your inbox. <br />
            Click it to activate your account.
          </p>
        </div>
        <Link href="/login" className="inline-block mt-8">
          <Button variant="outline" className="rounded-full px-8">Return to Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold tracking-tight font-[family-name:var(--font-display)]">
          Join the <span className="brand-gradient">ecosystem</span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          Create your account and start connecting today.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="full_name" className="text-sm font-semibold ml-1">Full Name</label>
            <input
              id="full_name"
              name="full_name"
              required
              placeholder="Jane Doe"
              className="w-full h-12 rounded-2xl border bg-muted/30 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="username" className="text-sm font-semibold ml-1">Username</label>
            <input
              id="username"
              name="username"
              required
              placeholder="janedoe"
              className="w-full h-12 rounded-2xl border bg-muted/30 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-semibold ml-1">Email Address</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@startup.com"
            className="w-full h-12 rounded-2xl border bg-muted/30 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>

        <div className="space-y-2 relative">
          <label htmlFor="password" className="text-sm font-semibold ml-1">Password</label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="••••••••"
              className="w-full h-12 rounded-2xl border bg-muted/30 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-semibold ml-1">I am a…</label>
          <div className="grid grid-cols-3 gap-3">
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
                <div className="h-full rounded-2xl border bg-background p-3 text-center transition-all peer-checked:border-primary peer-checked:bg-primary/5 hover:border-primary/50">
                  <p className="text-sm font-bold">{r.label}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground leading-tight">{r.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-2xl text-base font-bold shadow-lg shadow-primary/20 transition-all"
        >
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value="/dashboard" />
          <Button type="submit" variant="outline" className="w-full rounded-2xl h-12 font-semibold">Google</Button>
        </form>
        <form action={signInWithGitHub}>
          <input type="hidden" name="next" value="/dashboard" />
          <Button type="submit" variant="outline" className="w-full rounded-2xl h-12 font-semibold">GitHub</Button>
        </form>
      </div>

      <p className="text-center text-sm text-muted-foreground mt-8">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
