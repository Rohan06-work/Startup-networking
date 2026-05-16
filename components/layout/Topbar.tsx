"use client";

import Link from "next/link";
import { Menu, Bell, Zap, MessageSquare, Plus, Compass } from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { useUserStore } from "@/stores/useUserStore";
import { GlobalSearch } from "../search/GlobalSearch";
import { Button } from "../ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Avatar } from "@/components/shared/Avatar";
import type { Profile } from "@/types/app.types";

interface TopbarProps {
  profile?: Profile | null;
}

export function Topbar({ profile }: TopbarProps) {
  const { setSidebarOpen } = useUIStore();
  const { notificationCount } = useUserStore();

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border/80 bg-background/65 px-4 backdrop-blur-2xl md:px-6">
      <div className="flex items-center gap-4 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/dashboard/feed" className="flex items-center gap-2 rounded-xl border border-border/70 px-2.5 py-1.5 bg-card/50">
          <Zap className="h-4 w-4 text-cyan-300 fill-cyan-300" />
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Pulse</span>
        </Link>
      </div>

      <div className="hidden lg:flex items-center gap-3">
        <div className="neo-pill">
          <Compass className="mr-1.5 h-3.5 w-3.5 text-cyan-300" />
          Signal Board
        </div>
      </div>

      <div className="flex-1 max-w-2xl mx-auto px-4">
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <Link href="/dashboard/startups/new">
          <Button variant="ghost" size="icon" className="hidden md:flex rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted">
            <Plus className="h-5 w-5" />
          </Button>
        </Link>

        <Link href="/dashboard/messages" className="relative rounded-xl border border-border/70 bg-card/50 p-2 text-muted-foreground hover:text-foreground transition-colors">
          <MessageSquare className="h-5 w-5" />
        </Link>

        <div className="flex items-center gap-1 rounded-xl border border-border/80 bg-card/70 px-1.5 py-1 shadow-[0_8px_20px_-18px_rgba(8,145,178,0.9)]">
          <ThemeToggle />
        </div>

        <Link
          href="/dashboard/notifications"
          className="relative rounded-xl border border-border/70 bg-card/50 p-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-400 px-1 text-[10px] text-slate-950 font-bold">
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </Link>

        <Link
          href="/dashboard/settings"
          aria-label="Open profile settings"
          className="ml-1 rounded-full ring-offset-background transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2"
          title="Profile settings"
        >
          <Avatar src={profile?.avatar_url} name={profile?.full_name ?? profile?.username} size="sm" />
        </Link>
      </div>
    </header>
  );
}
