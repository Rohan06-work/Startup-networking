"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { Menu, Bell, Zap, MessageSquare, Plus, Compass } from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { useUserStore } from "@/stores/useUserStore";
import { GlobalSearch } from "../search/GlobalSearch";
import { Button } from "../ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Avatar } from "@/components/shared/Avatar";
import { NotificationBellPopover } from "./NotificationBellPopover";
import { NotificationToastContainer } from "./NotificationToastContainer";
import type { Profile } from "@/types/app.types";

interface TopbarProps {
  profile?: Profile | null;
}

export function Topbar({ profile }: TopbarProps) {
  const { setSidebarOpen, setCommandPaletteOpen } = useUIStore();
  const { notificationCount } = useUserStore();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const bellRef = useRef<HTMLButtonElement>(null);

  return (
    <header className="sticky top-0 z-30 flex h-24 items-center justify-between bg-transparent px-4 md:px-6">
      <div className="relative flex h-16 w-full items-center justify-between rounded-2xl border border-border/80 bg-card/75 px-4 shadow-[0_12px_32px_-28px_rgba(0,0,0,0.12)] backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/15 to-transparent" />
        <div className="flex items-center gap-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            className="rounded-xl border border-border/80 bg-card p-2 text-muted-foreground shadow-sm hover:bg-muted hover:text-foreground"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/dashboard/feed" className="flex items-center gap-2 rounded-xl border border-blue-200/50 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 px-3 py-2">
            <Zap className="h-4 w-4 fill-blue-600 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400">Pulse</span>
          </Link>
        </div>

        <div className="hidden lg:flex items-center gap-3">
          <div className="section-kicker border-border/40 bg-muted/40">
            <Compass className="mr-1.5 h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            Workspace
          </div>
        </div>

        <div className="flex-1 max-w-2xl mx-auto px-3 md:px-4">
          <GlobalSearch />
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Open command palette"
            className="hidden rounded-lg border border-border/80 bg-card/60 px-2.5 py-1.5 text-[10px] font-bold text-muted-foreground shadow-sm hover:border-primary/25 hover:text-foreground md:inline-flex gap-0.5"
          >
            <span>⌘</span><span>⇧</span><span>K</span>
          </button>
          <Link href="/dashboard/startups/new" aria-label="Create a startup">
            <Button variant="ghost" size="icon" className="group hidden rounded-2xl text-muted-foreground hover:text-foreground hover:bg-muted md:flex">
              <Plus className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110" />
            </Button>
          </Link>

          <Link
            href="/dashboard/messages"
            aria-label="Open messages"
            className="group relative rounded-xl border border-border/80 bg-card/60 p-2.5 text-muted-foreground shadow-sm transition-all hover:border-primary/25 hover:text-foreground"
          >
            <MessageSquare className="h-5 w-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
          </Link>

          <div className="flex items-center gap-1 rounded-xl border border-border/80 bg-card/60 px-1.5 py-1 shadow-sm">
            <ThemeToggle />
          </div>

          <div className="relative">
            <button
              type="button"
              ref={bellRef}
              onClick={() => setPopoverOpen((prev) => !prev)}
              aria-label="Toggle notifications menu"
              className="group relative rounded-xl border border-border/80 bg-card/60 p-2.5 text-muted-foreground shadow-sm transition-all hover:border-primary/25 hover:text-foreground"
            >
              <Bell className="h-5 w-5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
              {notificationCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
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

          <Link
            href="/dashboard/settings"
            aria-label="Open profile settings"
            className="ml-1 rounded-full ring-offset-background transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            title="Profile settings"
          >
            <Avatar src={profile?.avatar_url} name={profile?.full_name ?? profile?.username} size="sm" />
          </Link>
        </div>
      </div>
      <NotificationToastContainer />
    </header>
  );
}
