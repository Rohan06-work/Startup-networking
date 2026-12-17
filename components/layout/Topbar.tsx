"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { Menu, Bell, Zap, MessageSquare, Plus, Compass, Sparkles, Command } from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { useUserStore } from "@/stores/useUserStore";
import { GlobalSearch } from "../search/GlobalSearch";
import { Button } from "../ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Avatar } from "@/components/shared/Avatar";
import { NotificationBellPopover } from "./NotificationBellPopover";
import { NotificationToastContainer } from "./NotificationToastContainer";
import type { Profile } from "@/types/app.types";
import { cn } from "@/lib/utils/helpers";

interface TopbarProps {
  profile?: Profile | null;
  unreadMessagesCount?: number;
}

export function Topbar({ profile, unreadMessagesCount = 0 }: TopbarProps) {
  const { setSidebarOpen, setCommandPaletteOpen } = useUIStore();
  const { notificationCount } = useUserStore();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const bellRef = useRef<HTMLButtonElement>(null);

  const planTier = (profile as any)?.subscription_tier || profile?.billing_tier || "free";
  const isPro = planTier === "pro" || planTier === "enterprise" || planTier === "founder";
  const userRole = String(profile?.role || "founder");

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between bg-transparent px-4 md:px-6">
      <div className="relative flex h-16 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-border/80 bg-card/90 dark:border-white/[0.08] dark:bg-[#0C0C0E]/90 px-3 sm:px-4 shadow-lg dark:shadow-[0_4px_24px_rgba(0,0,0,0.6)] backdrop-blur-md transition-colors duration-200">
        <div className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-500/30 via-indigo-500/30 to-transparent" />
        
        {/* Mobile Menu & Live Indicator */}
        <div className="flex items-center gap-3 shrink-0 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            className="h-9 w-9 flex items-center justify-center rounded-xl border border-border/80 bg-muted/70 dark:border-white/[0.08] dark:bg-zinc-900 text-muted-foreground shadow-xs hover:text-foreground transition-colors"
          >
            <Menu className="h-4 w-4" />
          </button>
          <Link href="/dashboard/feed" className="flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 shadow-xs">
            <Zap className="h-3.5 w-3.5 fill-amber-500 dark:fill-amber-400 text-amber-600 dark:text-amber-400 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">Signal</span>
          </Link>
        </div>

        {/* Desktop Workspace Status Pill */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 select-none">
          <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/50 px-3 py-1.5 text-xs font-semibold text-foreground">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <Compass className="h-3.5 w-3.5 text-primary" />
            <span className="uppercase tracking-wider text-[10px] font-bold whitespace-nowrap">
              {userRole === "investor" ? "Investor Dealroom" : userRole === "jobseeker" || userRole === "engineer" ? "Talent Workspace" : "Founder Hub"}
            </span>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="min-w-0 flex-1 max-w-xl mx-auto px-1 sm:px-3">
          <GlobalSearch />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Open command palette"
            title="Command Palette (Cmd+K)"
            className="hidden rounded-xl border border-border/70 bg-muted/50 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground md:inline-flex items-center gap-1.5 transition-colors"
          >
            <Command className="h-3.5 w-3.5 text-primary" />
            <span className="font-mono text-[10px] bg-background/80 border border-border/60 px-1.5 py-0.5 rounded">⌘K</span>
          </button>

          <Link
            href="/dashboard/messages"
            aria-label="Open messages"
            title="Messages"
            className="group relative h-9 w-9 flex items-center justify-center rounded-xl border border-border/80 bg-muted/60 dark:border-white/[0.08] dark:bg-black/80 text-muted-foreground shadow-xs transition-colors hover:bg-muted dark:hover:bg-zinc-900 hover:text-foreground"
          >
            <MessageSquare className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
            {unreadMessagesCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-black text-white shadow-xs">
                {unreadMessagesCount > 9 ? "9+" : unreadMessagesCount}
              </span>
            )}
          </Link>

          <ThemeToggle />

          <div className="relative">
            <button
              type="button"
              ref={bellRef}
              onClick={() => setPopoverOpen((prev) => !prev)}
              aria-label="Toggle notifications menu"
              className="group relative h-9 w-9 flex items-center justify-center rounded-xl border border-border/80 bg-muted/60 dark:border-white/[0.08] dark:bg-black/80 text-muted-foreground shadow-xs transition-colors hover:bg-muted dark:hover:bg-zinc-900 hover:text-foreground"
            >
              <Bell className="h-4 w-4 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-12" />
              {notificationCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-black text-black shadow-xs">
                  {notificationCount > 9 ? "9+" : notificationCount}
                </span>
              )}
            </button>
            <NotificationBellPopover
              isOpen={popoverOpen}
              onClose={() => setPopoverOpen(false)}
              triggerRef={bellRef}
            />
          </div>

          {/* User Profile Avatar */}
          <div className="relative ml-1">
            <Link
              href="/dashboard/settings"
              aria-label="Open profile settings"
              className="block rounded-full ring-2 ring-transparent transition-all hover:ring-indigo-500/40 focus:outline-none"
              title="Profile settings"
            >
              <Avatar src={profile?.avatar_url} name={profile?.full_name ?? profile?.username} size="sm" />
            </Link>
            {profile?.custom_status_emoji && (
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-card dark:bg-[#0B0E14] border border-border dark:border-white/[0.08] text-[9px] shadow-xs pointer-events-none select-none">
                {profile.custom_status_emoji}
              </span>
            )}
          </div>
        </div>
      </div>
      <NotificationToastContainer />
    </header>
  );
}
