"use client";

import { useState } from "react";
import { 
  Sparkles, 
  UserPlus, 
  MessageSquare, 
  Handshake, 
  Check, 
  ArrowRight,
  Zap,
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

export function UserSuggestionBar({ initialSuggestions = [] }: { initialSuggestions?: SuggestedUser[] }) {
  const [suggestions, setSuggestions] = useState<SuggestedUser[]>(initialSuggestions);
  const [connectedMap, setConnectedMap] = useState<Record<string, boolean>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  if (!suggestions || suggestions.length === 0) return null;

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
    <section className="mb-6 w-full border-y border-border py-5 text-left">
      <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <h3 className="font-display text-base font-black tracking-tight text-foreground sm:text-lg">
              People to meet
            </h3>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Suggested from profile alignment and active network signals.
          </p>
        </div>

        <Link
          href="/dashboard/founders"
          className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0"
        >
          View All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {suggestions.slice(0, 3).map((user) => {
          const isConnected = connectedMap[user.id];
          const isLoading = loadingMap[user.id];

          return (
            <article
              key={user.id}
              className="group flex flex-col justify-between rounded-lg border border-border bg-card p-4 shadow-sm transition-[border-color,box-shadow] hover:border-blue-500/40 hover:shadow-md"
            >
              <div>
                {/* Match Score Badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-1 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                    <Zap className="h-3 w-3" />
                    {user.matchScore}% aligned
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Suggested</span>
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
                <p className="mb-3 rounded-md border border-border bg-muted/40 p-2 text-[11px] font-medium leading-snug text-muted-foreground">
                  {user.matchReason}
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
            </article>
          );
        })}
      </div>
    </section>
  );
}
