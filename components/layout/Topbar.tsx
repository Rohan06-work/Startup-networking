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
}

export function Topbar({ profile }: TopbarProps) {
  const { setSidebarOpen, setCommandPaletteOpen } = useUIStore();
  const { notificationCount } = useUserStore();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const bellRef = useRef<HTMLButtonElement>(null);

  const planTier = (profile as any)?.subscription_tier || profile?.billing_tier || "free";
  const isPro = planTier === "pro" || planTier === "enterprise" || planTier === "founder";
  const userRole = String(profile?.role || "founder");

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between bg-transparent px-4 md:px-6">
      <div className="relative flex h-16 w-full items-center justify-between rounded-2xl border border-border/80 bg-card/80 px-4 shadow-[0_16px_36px_-24px_rgba(0,0,0,0.15)] backdrop-blur-2xl transition-all duration-300">
        <div className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/25 to-transparent" />
        
        {/* Mobile Menu & Live Indicator */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            className="rounded-xl border border-border/80 bg-card/80 p-2 text-muted-foreground shadow-xs hover:bg-muted hover:text-foreground transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/dashboard/feed" className="flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 shadow-xs">
            <Zap className="h-4 w-4 fill-blue-500 text-blue-500 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">Signal</span>
          </Link>
        </div>

        {/* Desktop Workspace & Role Status Pill */}
        <div className="hidden lg:flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-muted/30 px-3 py-1.5 text-xs font-bold text-foreground/80 shadow-xs backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <Compass className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span className="uppercase tracking-wider text-[11px] font-black">
              {userRole === "investor" ? "Investor Dealroom" : userRole === "jobseeker" || userRole === "engineer" ? "Talent Workspace" : "Founder Hub"}
            </span>
          </div>

          <span className={cn(
            "px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg border shadow-xs flex items-center gap-1",
            isPro 
              ? "bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-indigo-500/10 text-indigo-600 dark:text-indigo-300 border-indigo-500/30" 
              : "bg-slate-100 dark:bg-zinc-800 text-slate-500 border-slate-200 dark:border-zinc-700"
          )}>
            <Sparkles className="h-3 w-3 text-amber-500" />
            {isPro ? "PRO" : "FREE"}
          </span>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-xl mx-auto px-3 md:px-6">
          <GlobalSearch />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 md:gap-2.5">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Open command palette"
            className="hidden rounded-xl border border-border/80 bg-muted/40 px-3 py-1.5 text-[11px] font-bold text-muted-foreground shadow-xs hover:border-blue-500/40 hover:text-foreground md:inline-flex items-center gap-1 transition-all"
          >
            <Command className="h-3.5 w-3.5" />
            <span>K</span>
          </button>

          <Button asChild variant="outline" size="sm" className="hidden md:flex items-center gap-1.5 rounded-xl border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-500/20 text-xs">
            <Link href="/dashboard/startups/new" aria-label="Create a startup">
              <Plus className="h-4 w-4" />
              <span>New</span>
            </Link>
          </Button>

          <Link
            href="/dashboard/messages"
            aria-label="Open messages"
            className="group relative rounded-xl border border-border/80 bg-card/80 p-2.5 text-muted-foreground shadow-xs transition-all hover:border-blue-500/30 hover:text-foreground"
          >
            <MessageSquare className="h-4.5 w-4.5 transition-transform duration-300 group-hover:scale-110" />
          </Link>

          <ThemeToggle />

          <div className="relative">
            <button
              type="button"
              ref={bellRef}
              onClick={() => setPopoverOpen((prev) => !prev)}
              aria-label="Toggle notifications menu"
              className="group relative rounded-xl border border-border/80 bg-card/80 p-2.5 text-muted-foreground shadow-xs transition-all hover:border-blue-500/30 hover:text-foreground"
            >
              <Bell className="h-4.5 w-4.5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
              {notificationCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-black text-white shadow-xs animate-bounce">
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
              className="block rounded-full ring-2 ring-transparent transition-all hover:ring-blue-500/40 focus:outline-none"
              title="Profile settings"
            >
              <Avatar src={profile?.avatar_url} name={profile?.full_name ?? profile?.username} size="sm" />
            </Link>
            {profile?.custom_status_emoji && (
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-background border border-border text-[9px] shadow-xs pointer-events-none select-none">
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
