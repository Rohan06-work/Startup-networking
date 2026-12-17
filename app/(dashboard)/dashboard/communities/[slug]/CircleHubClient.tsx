"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Lock, 
  Globe, 
  ArrowLeft, 
  ShieldCheck, 
  LogOut, 
  Loader2, 
  Sparkles, 
  Hash, 
  MessageSquare,
  Trophy,
  Calendar,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { joinCircleAction, leaveCircleAction } from "@/lib/actions/circles.actions";
import { ChatWindow } from "@/components/community/ChatWindow";
import Link from "next/link";

interface Member {
  role: string;
  profile: {
    id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
    role: string;
  };
}

interface CircleHubClientProps {
  circle: {
    id: string;
    name: string;
    slug: string;
    description: string;
    niche: string;
    is_private: boolean;
    created_at: string;
    owner: {
      id: string;
      username: string;
      full_name: string;
    };
  };
  isMember: boolean;
  isOwner: boolean;
  members: Member[];
  channel: any;
  userProfile: any;
}

export function CircleHubClient({
  circle,
  isMember,
  isOwner,
  members,
  channel,
  userProfile
}: CircleHubClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<"chat" | "playbook">("chat");

  const handleJoinCircle = () => {
    startTransition(async () => {
      const result = await joinCircleAction(circle.id);
      if (result.error) {
        alert(result.error);
      } else {
        router.refresh();
      }
    });
  };

  const handleLeaveCircle = () => {
    if (confirm("Are you sure you want to leave this circle?")) {
      startTransition(async () => {
        const result = await leaveCircleAction(circle.id);
        if (result.error) {
          alert(result.error);
        } else {
          router.push("/dashboard/communities");
        }
      });
    }
  };

  // If not a member, render Locked / Preview screen
  if (!isMember && !isOwner) {
    return (
      <div className="space-y-6">
        {/* Back Link */}
        <div className="flex items-center">
          <Link
            href="/dashboard/communities"
            className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Circles
          </Link>
        </div>

        {/* Preview Glass Card */}
        <div className="relative overflow-hidden rounded-[2rem] border border-blue-500/10 dark:border-blue-500/20 bg-gradient-to-br from-blue-500/[0.03] via-transparent to-indigo-500/[0.03] dark:from-blue-950/[0.05] dark:to-indigo-950/[0.02] p-8 md:p-12 shadow-[0_20px_50px_-32px_rgba(37,99,235,0.12)] backdrop-blur-xl relative overflow-hidden text-left">
          <div className="pointer-events-none absolute -right-[20%] -top-[40%] h-[300px] w-[300px] rounded-full bg-blue-500/10 blur-[100px]" />
          
          <div className="relative max-w-2xl space-y-6">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-3.5 py-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                {circle.niche || "General"}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                {circle.is_private ? (
                  <>
                    <Lock className="h-3.5 w-3.5" /> Private Circle
                  </>
                ) : (
                  <>
                    <Globe className="h-3.5 w-3.5" /> Public Circle
                  </>
                )}
              </span>
            </div>

            <h1 className="font-display text-3xl font-black tracking-tight text-gradient sm:text-5xl">
              {circle.name}
            </h1>

            <p className="text-sm font-semibold leading-relaxed text-slate-500 dark:text-zinc-400 sm:text-base">
              {circle.description || "No description provided yet."}
            </p>

            <div className="h-px w-full bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-transparent" />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="premium-card p-4 flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-500">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Members count</p>
                  <p className="text-sm font-extrabold text-foreground mt-0.5">{members.length} builders joined</p>
                </div>
              </div>

              <div className="premium-card p-4 flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-500">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Circle Creator</p>
                  <p className="text-sm font-extrabold text-foreground mt-0.5">{circle.owner?.full_name || `@${circle.owner?.username}`}</p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              {circle.is_private ? (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 text-sm text-red-500/80 font-bold max-w-md">
                  🔒 This is a private, curated circle. You must be invited or approved by the owner to enter the Hub.
                </div>
              ) : (
                <div className="space-y-4">
                  <Button
                    onClick={handleJoinCircle}
                    disabled={isPending}
                    className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-sm font-bold text-white hover:from-blue-500 hover:to-indigo-500 shadow-[0_12px_24px_rgba(37,99,235,0.25)] active:scale-95 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" /> Unlocking Circle Hub...
                      </>
                    ) : (
                      <>
                        Join Circle Hub & Unlock Chat <Sparkles className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Joining instantly unlocks the real-time community chat room and member deck.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Member/Owner Circle Hub
  return (
    <div className="space-y-6">
      {/* Top Signal Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/dashboard/communities"
          className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors self-start"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Circles
        </Link>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Circle Hub Active
          </span>
          {isOwner && (
            <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-[10px] font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              Owner Mode
            </span>
          )}
        </div>
      </div>

      {/* Main Hub Grid */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left Stats & Playbook Panel */}
        <div className="lg:col-span-3 space-y-4 flex flex-col justify-start">
          <div className="premium-card p-5 text-left space-y-4">
            <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              {circle.niche || "General"}
            </span>

            <h2 className="text-xl font-black text-foreground tracking-tight leading-tight">
              {circle.name}
            </h2>

            <p className="text-xs text-muted-foreground leading-relaxed font-semibold">
              {circle.description || "No description yet."}
            </p>

            <div className="h-px w-full bg-border/60" />

            {/* Info Metrics */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-blue-500" /> Members
                </span>
                <span className="text-foreground font-black">{members.length}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-indigo-500" /> Created
                </span>
                <span className="text-foreground font-black">
                  {new Date(circle.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-violet-500" /> Privacy
                </span>
                <span className="text-foreground font-black uppercase text-[10px]">
                  {circle.is_private ? "Private" : "Public"}
                </span>
              </div>
            </div>
          </div>

          {/* GTM Playbook & Swap Focus Card */}
          <div className="premium-card p-5 text-left space-y-3 relative overflow-hidden group flex-1">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-2xl rounded-full pointer-events-none" />
            <h3 className="font-display font-extrabold text-sm text-foreground flex items-center gap-1.5">
              <Trophy className="h-4.5 w-4.5 text-blue-500" /> GTM Playbook Swaps
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium">
              This space is dedicated to active, high-traction peer momentum. Swap growth playbooks, share conversion hacks, and support launch days.
            </p>
            <div className="bg-slate-500/[0.03] dark:bg-zinc-800/[0.04] rounded-xl border border-border p-3.5 text-[11px] font-bold text-blue-600 dark:text-blue-400 mt-2">
              🚀 Focus: AI distribution, cold-email hacks, SEO sweeps, and hiring matching.
            </div>
          </div>

          {/* Leave Circle Button */}
          {!isOwner && (
            <Button
              onClick={handleLeaveCircle}
              disabled={isPending}
              variant="outline"
              className="w-full rounded-xl py-5 border-red-500/10 hover:border-red-500/20 text-red-500 hover:text-red-400 hover:bg-red-500/5 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <LogOut className="h-3.5 w-3.5" /> Leave Niche Circle
                </>
              )}
            </Button>
          )}
        </div>

        {/* Central Chat Workspace */}
        <div className="lg:col-span-6 flex flex-col premium-card p-0 overflow-hidden min-h-[580px] rounded-[2rem] bg-white/40 dark:bg-background/80">
          {channel ? (
            <ChatWindow channel={channel} user={userProfile} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
              <p className="text-sm font-bold">Configuring real-time room...</p>
            </div>
          )}
        </div>

        {/* Right Members Roster Deck */}
        <div className="lg:col-span-3 space-y-4 text-left flex flex-col justify-start">
          <div className="premium-card p-5 space-y-4 flex-1">
            <h3 className="font-display font-extrabold text-sm text-foreground flex items-center gap-1.5">
              <Users className="h-4.5 w-4.5 text-blue-500" /> Circle Roster ({members.length})
            </h3>

            <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
              {members.map((member) => {
                const username = member.profile?.username || "builder";
                const isMemberOwner = member.role === "owner";
                
                return (
                  <div key={member.profile?.id} className="flex items-center justify-between gap-3 p-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0 border ${
                        isMemberOwner
                          ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                          : "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400"
                      }`}>
                        {(member.profile?.full_name?.[0] || username[0] || "B").toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-foreground truncate">
                          {member.profile?.full_name || username}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-semibold truncate mt-0.5">
                          @{username}
                        </p>
                      </div>
                    </div>

                    <div>
                      {isMemberOwner ? (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-[8px] font-extrabold text-amber-600 dark:text-amber-400 border border-amber-500/20 uppercase tracking-wide">
                          Creator
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-500/10 px-2 py-0.5 text-[8px] font-extrabold text-muted-foreground border border-border uppercase tracking-wide">
                          Builder
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
