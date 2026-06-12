"use client";

import React, { useState } from "react";
import { Handshake, Target, ArrowRight, Sparkles, Building2, UserPlus, Gift } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { WarmIntroForm } from "@/app/(dashboard)/dashboard/warm-intros/warm-intro-form";

export function BountyBoard({ founders, intros, bounties, currentUserId }: any) {
  const [activeTab, setActiveTab] = useState<"intros" | "bounties">("bounties");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-200/50 dark:border-zinc-800/50 pb-px">
        <button
          onClick={() => setActiveTab("bounties")}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === "bounties" 
              ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" 
              : "border-transparent text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          Intro Bounties
        </button>
        <button
          onClick={() => setActiveTab("intros")}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === "intros" 
              ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" 
              : "border-transparent text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          My Requests
        </button>
      </div>

      {activeTab === "bounties" && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bounties.map((bounty: any) => (
            <div key={bounty.id} className="group rounded-3xl border border-white/50 bg-white/40 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl transition-all hover:-translate-y-1 hover:shadow-xl dark:border-zinc-800/50 dark:bg-zinc-900/40">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar src={bounty.requester?.avatar_url} name={bounty.requester?.full_name || bounty.requester?.username} size="md" />
                  <div>
                    <p className="font-display text-sm font-black text-slate-900 dark:text-white">
                      {bounty.requester?.full_name || bounty.requester?.username}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Seeking Intro</p>
                  </div>
                </div>
                {bounty.bounty_amount && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                    <Gift className="h-3 w-3" /> {bounty.bounty_amount}
                  </span>
                )}
              </div>
              
              <div className="space-y-3 mb-5">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">Target Profile</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">{bounty.target_role} {bounty.target_company && `at ${bounty.target_company}`}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">Context</p>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-3">{bounty.description}</p>
                </div>
              </div>

              <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md font-bold h-10">
                <Handshake className="h-4 w-4 mr-2" /> Offer Intro
              </Button>
            </div>
          ))}

          {bounties.length === 0 && (
            <div className="col-span-full py-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-zinc-800">
              <Target className="h-8 w-8 text-slate-400 mx-auto mb-3 opacity-50" />
              <p className="text-sm font-bold text-slate-500">No active bounties right now.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "intros" && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 premium-glass-card p-6 rounded-3xl border border-zinc-200/50 dark:border-white/5 bg-white/40 dark:bg-zinc-900/40">
            <h3 className="font-display text-lg font-black mb-4">Request Intro</h3>
            <WarmIntroForm founders={founders} />
          </div>
          <div className="lg:col-span-7 space-y-4">
            {intros.map((intro: any) => (
              <div key={intro.id} className="rounded-2xl border border-slate-200/50 bg-white/40 p-5 shadow-sm backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-900/40">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md">
                    {intro.status}
                  </span>
                  <span className="text-[10px] text-slate-500">{new Date(intro.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3 text-sm font-bold text-slate-800 dark:text-zinc-200 mb-3">
                  <span className="text-slate-500 dark:text-zinc-400 font-semibold text-xs">Via</span> 
                  {intro.connector?.full_name || intro.connector?.username}
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 mx-1" />
                  <span className="text-slate-500 dark:text-zinc-400 font-semibold text-xs">To</span> 
                  {intro.target?.full_name || intro.target?.username}
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-950/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/50 line-clamp-2">
                  {intro.message}
                </p>
              </div>
            ))}
            {intros.length === 0 && (
              <div className="py-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800">
                <p className="text-sm font-bold text-slate-500">No intro requests made yet.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
