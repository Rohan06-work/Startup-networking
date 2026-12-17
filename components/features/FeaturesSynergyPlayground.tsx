"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Zap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FeaturesSynergyPlayground() {
  const [simRole, setSimRole] = useState<string>("CTO");
  const [simStack, setSimStack] = useState<string>("Next.js + Supabase");
  const [simStage, setSimStage] = useState<string>("Seed Stage");

  const simulatedSynergyScore = useMemo(() => {
    let score = 88;
    if (simStack.includes("Next.js")) score += 4;
    if (simRole === "CTO") score += 3;
    if (simStage === "Seed Stage") score += 3;
    return Math.min(99, score);
  }, [simRole, simStack, simStage]);

  return (
    <section className="mb-24 rounded-[2.5rem] border border-blue-500/20 bg-gradient-to-br from-slate-900 via-zinc-900 to-slate-950 p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl">
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Info & Controls */}
        <div className="lg:col-span-6 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-1 text-xs font-extrabold text-blue-400 uppercase tracking-widest">
            <Zap className="h-3.5 w-3.5" /> Interactive Sandbox
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Test the Neural Synergy Engine Live
          </h2>
          <p className="text-sm text-zinc-300 font-medium leading-relaxed">
            Select your startup parameters below to estimate co-founder match precision and see which
            complementary signals our AI evaluates.
          </p>

          <div className="space-y-4 pt-4">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Role You&apos;re Looking For
              </label>
              <div className="grid grid-cols-3 gap-2">
                {["CTO", "Fullstack Eng", "Growth Lead"].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSimRole(role)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      simRole === role
                        ? "bg-blue-600 text-white border-blue-400 shadow-md"
                        : "bg-zinc-800/80 text-zinc-300 border-zinc-700 hover:bg-zinc-800"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Target Tech Stack
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["Next.js + Supabase", "Python + PyTorch", "Go + Microservices", "React Native + Node"].map(
                  (stack) => (
                    <button
                      key={stack}
                      type="button"
                      onClick={() => setSimStack(stack)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-left truncate ${
                        simStack === stack
                          ? "bg-blue-600 text-white border-blue-400 shadow-md"
                          : "bg-zinc-800/80 text-zinc-300 border-zinc-700 hover:bg-zinc-800"
                      }`}
                    >
                      {stack}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Company Stage
              </label>
              <div className="grid grid-cols-3 gap-2">
                {["Idea / Concept", "MVP Launched", "Seed Stage"].map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setSimStage(stage)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      simStage === stage
                        ? "bg-blue-600 text-white border-blue-400 shadow-md"
                        : "bg-zinc-800/80 text-zinc-300 border-zinc-700 hover:bg-zinc-800"
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Output Card */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-zinc-700/80 bg-zinc-950/80 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
              <div className="flex items-center space-x-3">
                <div className="h-3 w-3 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Live Synergy Engine Output
                </span>
              </div>
              <span className="text-xs font-mono text-blue-400 font-bold">MODEL_V4_READY</span>
            </div>

            <div className="text-center py-4">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-1">
                Estimated Match Precision Score
              </span>
              <div className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400">
                {simulatedSynergyScore}%
              </div>
              <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                High Synergy Co-Founder Pair
              </span>
            </div>

            {/* Complementary Breakdown */}
            <div className="mt-6 space-y-3 pt-4 border-t border-zinc-800/80 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Role Alignment ({simRole})</span>
                <span className="font-bold text-emerald-400">+35% Match</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Stack Overlap ({simStack})</span>
                <span className="font-bold text-blue-400">+40% Match</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Stage Velocity ({simStage})</span>
                <span className="font-bold text-violet-400">+24% Match</span>
              </div>
            </div>

            <Link href="/signup" className="block mt-6">
              <Button className="w-full h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm shadow-lg shadow-blue-500/25">
                Find Your Match on StartupSync
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
