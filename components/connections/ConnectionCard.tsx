"use client";

import Link from "next/link";
import {
  UserX,
  MessageCircle,
  Check,
  X,
  MapPin,
  ExternalLink,
  Loader2,
  Clock,
  Network,
  MoreVertical,
} from "lucide-react";
import { motion } from "framer-motion";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { cn } from "@/lib/utils/helpers";
import type { ConnectionInfo } from "@/lib/queries/connection.queries";
import {
  getCompatibilityData,
  getEcosystemRoleDetails,
  getMomentumTag,
} from "./connection-utils";
import type { TabType } from "./ConnectionsFilterBar";

interface ConnectionCardProps {
  conn: ConnectionInfo;
  currentUserId: string;
  activeTab: TabType;
  actionLoading: string | null;
  activeMenuId: string | null;
  showCompatibilityId: string | null;
  onToggleMenu: (id: string | null) => void;
  onToggleCompatibility: (id: string | null) => void;
  onDisconnect: (connectionId: string) => Promise<void>;
  onMessage: (profileId: string) => Promise<void>;
  onAccept: (connectionId: string) => Promise<void>;
  onDecline: (connectionId: string) => Promise<void>;
  onWithdraw: (connectionId: string) => Promise<void>;
  onToast: (msg: string) => void;
}

export function ConnectionCard({
  conn,
  currentUserId,
  activeTab,
  actionLoading,
  activeMenuId,
  showCompatibilityId,
  onToggleMenu,
  onToggleCompatibility,
  onDisconnect,
  onMessage,
  onAccept,
  onDecline,
  onWithdraw,
  onToast,
}: ConnectionCardProps) {
  const { profile, connectionId } = conn;
  const isLoading = actionLoading === connectionId;
  const isMsgLoading = actionLoading === `msg-${profile.id}`;
  const { score, factors, sharedTech } = getCompatibilityData(profile.id, currentUserId);
  const momentum = getMomentumTag(profile.id);
  const roleStyles = getEcosystemRoleDetails(profile.role);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      key={profile.id}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-card dark:bg-slate-950 dark:bg-zinc-950 p-5 shadow-lg shadow-black/35 hover:-translate-y-0.5 hover:shadow-black/50 transition-all duration-300",
        roleStyles.border
      )}
    >
      {/* Glowing decoration overlay inside card */}
      <div
        className="absolute -right-12 -top-12 h-32 w-32 rounded-full blur-2xl pointer-events-none opacity-20 group-hover:opacity-30 transition-opacity"
        style={{ backgroundColor: roleStyles.color }}
      />

      {/* Header / Profile info */}
      <div className="flex gap-4 items-start text-left mb-3 relative z-10">
        {/* Pulsating Sonar Pulse around Avatar */}
        <div className="relative shrink-0">
          <span className={cn("absolute -inset-1 rounded-full animate-ping opacity-30", roleStyles.pulse)} />
          <Avatar
            src={profile.avatar_url}
            name={profile.full_name}
            size="md"
            className="border border-white/10"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <Link
              href={`/dashboard/founders/${profile.username}`}
              className="font-black text-foreground hover:text-primary dark:text-slate-100 text-sm truncate flex items-center gap-1"
            >
              {profile.full_name ?? profile.username}
              <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>

            {/* 3-Dot Dropdown Option Menu */}
            <div className="relative">
              <button
                onClick={() => onToggleMenu(activeMenuId === connectionId ? null : connectionId)}
                className="p-1 rounded-lg text-muted-foreground hover:text-muted-foreground hover:bg-white/5 transition-all cursor-pointer"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              {activeMenuId === connectionId && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => onToggleMenu(null)}
                  />
                  <div className="absolute right-0 mt-1.5 w-40 origin-top-right rounded-xl border border-border/80 bg-card dark:bg-zinc-950 p-1 shadow-lg shadow-black/20 z-40 text-left">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/dashboard/founders/${profile.username}`);
                        onToast("Copied profile link!");
                        onToggleMenu(null);
                      }}
                      className="flex w-full items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase text-foreground/80 hover:bg-muted dark:text-zinc-300 dark:hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                    >
                      Copy Link
                    </button>
                    <button
                      onClick={() => {
                        onToast("Muted notifications from this user");
                        onToggleMenu(null);
                      }}
                      className="flex w-full items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase text-foreground/80 hover:bg-muted dark:text-zinc-300 dark:hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                    >
                      Mute Alerts
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <p className="text-[10px] font-bold text-slate-450 text-left">@{profile.username}</p>

          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
            <Badge variant="outline" className={cn("text-[8px] px-1.5 py-0.5 uppercase tracking-widest font-black", roleStyles.badge)}>
              {profile.role}
            </Badge>
            {profile.location && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-muted-foreground">
                <MapPin className="h-2.5 w-2.5 shrink-0" />
                {profile.location}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Inline Mini SVG Connection Bridge */}
      <div className="my-3.5 p-2 bg-muted/60 dark:bg-card/80 border border-border/80 rounded-xl flex items-center justify-between relative overflow-hidden select-none">
        <svg className="w-full h-8" viewBox="0 0 240 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id={`bridge-grad-${profile.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor={roleStyles.color} />
            </linearGradient>
          </defs>

          <line x1="24" y1="16" x2="216" y2="16" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

          <line
            x1="24"
            y1="16"
            x2="216"
            y2="16"
            stroke={`url(#bridge-grad-${profile.id})`}
            strokeWidth="2.2"
            strokeLinecap="round"
            className="opacity-90"
          />

          <circle r="3.2" fill="#ffffff" filter="drop-shadow(0 0 2.5px #fff)">
            <animateMotion path="M 24 16 L 216 16" dur="2s" repeatCount="indefinite" />
          </circle>

          <circle cx="24" cy="16" r="4.5" fill="#3b82f6" />
          <circle cx="24" cy="16" r="8" stroke="#3b82f6" strokeWidth="1" strokeOpacity="0.4" className="animate-pulse" />

          <circle cx="216" cy="16" r="4.5" fill={roleStyles.color} />
          <circle cx="216" cy="16" r="8" stroke={roleStyles.color} strokeWidth="1" strokeOpacity="0.4" className="animate-pulse" />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <button
            type="button"
            onClick={() => onToggleCompatibility(showCompatibilityId === connectionId ? null : connectionId)}
            className="pointer-events-auto bg-card dark:bg-slate-950 border border-border/80 px-2 py-0.5 rounded-full text-[9px] font-black text-foreground dark:text-slate-100 uppercase tracking-widest font-mono hover:bg-muted/80 dark:hover:bg-slate-900 transition-colors cursor-pointer"
          >
            {score}% Sync
          </button>
        </div>
      </div>

      {/* Stable Builder Activity Momentum Feed Tag */}
      <div className={cn(
        "mb-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-wide rounded-xl border self-start relative z-10",
        momentum.color
      )}>
        <span>{momentum.icon}</span>
        <span>{momentum.label}</span>
      </div>

      {/* Description / Bio */}
      <p className="text-xs text-muted-foreground leading-relaxed font-medium mb-3 min-h-[40px] text-left relative z-10">
        {profile.bio ? (
          profile.bio.length > 100 ? `${profile.bio.slice(0, 100)}...` : profile.bio
        ) : (
          <span className="italic text-slate-600">No bio description provided.</span>
        )}
      </p>

      {/* Compatibility Breakdown Popover */}
      {showCompatibilityId === connectionId && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-4 rounded-xl border border-violet-500/15 dark:border-violet-450/20 bg-violet-950/20 p-3 relative overflow-hidden text-left z-10"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase tracking-wider text-violet-600 dark:text-violet-400 font-black flex items-center gap-1">
              <Network className="h-3 w-3 text-violet-500" />
              Synergy Factors
            </span>
            <span className="text-[10px] font-black text-violet-300 font-mono">
              {score}% Match
            </span>
          </div>

          <div className="h-1.5 w-full bg-violet-500/10 rounded-full overflow-hidden mb-3">
            <div
              style={{ width: `${score}%` }}
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 rounded-full"
            />
          </div>

          <div className="space-y-2.5">
            {factors.map((factor, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-[9.5px] font-black">
                  <span className="text-slate-350">{factor.title}</span>
                  <span className="text-violet-600 dark:text-violet-400 font-mono">{factor.value}%</span>
                </div>
                <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${factor.value}%` }}
                    className="h-full bg-violet-500/60 rounded-full"
                  />
                </div>
                <p className="text-[9px] text-slate-500 font-semibold leading-relaxed">{factor.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-3.5 pt-3 border-t border-violet-500/10">
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-black block mb-1.5">
              Shared Tech Stack
            </span>
            <div className="flex flex-wrap gap-1">
              {sharedTech.map((tech) => (
                <span key={tech} className="text-[8px] font-bold px-2 py-0.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="pt-3 border-t border-border/60 flex items-center gap-2.5 justify-end relative z-10">
        {activeTab === "connections" && (
          <>
            <button
              onClick={() => onDisconnect(connectionId)}
              disabled={isLoading}
              className="h-8.5 rounded-xl border border-rose-500/20 bg-rose-500/[0.05] px-3.5 text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
            >
              {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <UserX className="h-3.5 w-3.5" />}
              Disconnect
            </button>
            <button
              onClick={() => onMessage(profile.id)}
              disabled={isMsgLoading}
              className="h-8.5 rounded-xl bg-blue-600 px-4 text-[10px] font-black uppercase tracking-wider text-white hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/10 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
            >
              {isMsgLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <MessageCircle className="h-3.5 w-3.5" />}
              Message
            </button>
          </>
        )}

        {activeTab === "received" && (
          <>
            <button
              onClick={() => onDecline(connectionId)}
              disabled={isLoading}
              className="h-8.5 rounded-xl border border-border/80 px-3.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground hover:bg-white/5 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
            >
              {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3.5 w-3.5" />}
              Decline
            </button>
            <button
              onClick={() => onAccept(connectionId)}
              disabled={isLoading}
              className="h-8.5 rounded-xl bg-emerald-600 px-4 text-[10px] font-black uppercase tracking-wider text-white hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-500/10 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
            >
              {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              Accept
            </button>
          </>
        )}

        {activeTab === "sent" && (
          <>
            <div className="mr-auto text-[10px] text-slate-500 font-bold flex items-center gap-1">
              <Clock className="h-3 w-3" /> Pending
            </div>
            <button
              onClick={() => onWithdraw(connectionId)}
              disabled={isLoading}
              className="h-8.5 rounded-xl border border-border/80 px-3.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground hover:bg-rose-500/[0.05] hover:text-rose-500 hover:border-rose-500/25 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
            >
              {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3.5 w-3.5" />}
              Withdraw
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}
