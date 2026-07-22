"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Sparkles, 
  UserPlus, 
  MessageSquare, 
  Handshake, 
  Check, 
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

interface SuggestedUser {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  matchScore: number;
  matchReason: string;
  tags?: string[];
}

const MOCK_SUGGESTIONS: SuggestedUser[] = [
  {
    id: "s1",
    username: "alex_rivera",
    full_name: "Alex Rivera",
    avatar_url: null,
    role: "CTO & Co-founder",
    matchScore: 98,
    matchReason: "Matches your Next.js & PyTorch stack",
    tags: ["AI Infra", "PyTorch", "Next.js"],
  },
  {
    id: "s2",
    username: "sarah_chen",
    full_name: "Sarah Chen",
    avatar_url: null,
    role: "Lead Angel & Syndicate",
    matchScore: 95,
    matchReason: "Active AI Pre-seed investor",
    tags: ["Pre-seed", "SaaS", "Angel"],
  },
  {
    id: "s3",
    username: "marcus_vibe",
    full_name: "Marcus Vance",
    avatar_url: null,
    role: "Principal Product Engineer",
    matchScore: 92,
    matchReason: "Top 1% Execution streak",
    tags: ["TypeScript", "Vector DB", "Rust"],
  },
];

export function UserSuggestionBar({ initialSuggestions = MOCK_SUGGESTIONS }: { initialSuggestions?: SuggestedUser[] }) {
  const [suggestions, setSuggestions] = useState<SuggestedUser[]>(initialSuggestions);
  const [connectedMap, setConnectedMap] = useState<Record<string, boolean>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  const handleConnect = async (userId: string) => {
    setLoadingMap((prev) => ({ ...prev, [userId]: true }));
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("connections").insert({
          requester_id: user.id,
          addressee_id: userId,
          status: "pending",
        });
      }
    } catch (err) {
      console.error("Connect error:", err);
    } finally {
      setLoadingMap((prev) => ({ ...prev, [userId]: false }));
      setConnectedMap((prev) => ({ ...prev, [userId]: true }));
    }
  };

  return (
    <div className="w-full rounded-3xl border border-white/30 dark:border-white/10 bg-white/60 dark:bg-zinc-900/60 p-5 sm:p-6 backdrop-blur-3xl shadow-xl relative overflow-hidden text-left mb-8">
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-indigo-500/5 to-purple-500/5 pointer-events-none" />
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <h3 className="font-display font-black text-slate-900 dark:text-white text-base sm:text-lg tracking-tight">
              AI User Suggestion Engine
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold mt-1">
            AI matchmaking based on skill stack, build streak, and ecosystem intent.
          </p>
        </div>

        <Link
          href="/dashboard/founders"
          className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0"
        >
          View All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Suggestion Cards Bar */}
      <div className="grid gap-4 sm:grid-cols-3 relative z-10">
        {suggestions.slice(0, 3).map((user) => {
          const isConnected = connectedMap[user.id];
          const isLoading = loadingMap[user.id];

          return (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative rounded-2xl border border-white/50 dark:border-zinc-800/80 bg-white/70 dark:bg-zinc-950/70 p-4 shadow-sm hover:shadow-xl hover:border-indigo-500/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Match Score Badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-blue-500/15 to-indigo-500/15 text-blue-600 dark:text-blue-300 text-[10px] font-black border border-blue-500/30">
                    <Zap className="h-3 w-3 text-amber-500 fill-amber-500/20" />
                    {user.matchScore}% Match Synergy
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">AI Signal</span>
                </div>

                {/* Profile Header */}
                <div className="flex items-center gap-3 mb-3">
                  <Link href={`/dashboard/founders/${user.username}`}>
                    <Avatar className="h-11 w-11 border border-slate-200 dark:border-zinc-800 group-hover:border-indigo-500/40 transition-all">
                      <AvatarImage src={user.avatar_url || ""} />
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-600 dark:text-indigo-300 font-extrabold text-sm">
                        {user.full_name?.[0] || user.username[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link href={`/dashboard/founders/${user.username}`} className="font-bold text-slate-900 dark:text-white text-xs truncate hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block">
                      {user.full_name || `@${user.username}`}
                    </Link>
                    <p className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 truncate">{user.role}</p>
                  </div>
                </div>

                {/* Match Reason */}
                <p className="text-[11px] font-medium text-slate-600 dark:text-zinc-300 leading-snug mb-3 bg-slate-50/80 dark:bg-zinc-900/50 p-2 rounded-xl border border-slate-100 dark:border-zinc-800">
                  ⚡ {user.matchReason}
                </p>

                {/* Tags */}
                {user.tags && user.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {user.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-[9px] font-semibold text-slate-600 dark:text-zinc-400">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/60">
                <Button
                  onClick={() => handleConnect(user.id)}
                  disabled={isConnected || isLoading}
                  size="sm"
                  variant={isConnected ? "outline" : "default"}
                  className={`flex-1 h-8 text-[11px] font-bold rounded-xl ${
                    isConnected
                      ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                      : "bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                  }`}
                >
                  {isConnected ? (
                    <>
                      <Check className="h-3.5 w-3.5 mr-1" /> Sent
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5 mr-1" /> Connect
                    </>
                  )}
                </Button>

                <Link href={`/dashboard/messages?recipient=${user.id}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full h-8 text-[11px] font-bold rounded-xl border-slate-200 dark:border-zinc-800">
                    <MessageSquare className="h-3.5 w-3.5 mr-1 text-indigo-500" /> DM
                  </Button>
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
