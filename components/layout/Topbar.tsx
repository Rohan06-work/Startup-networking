"use client";

import Link from "next/link";
import { Menu, Bell, Zap, MessageSquare, Plus } from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { useUserStore } from "@/stores/useUserStore";
import { cn } from "@/lib/utils/helpers";
import { GlobalSearch } from "../search/GlobalSearch";
import { Button } from "../ui/button";

export function Topbar() {
  const { setSidebarOpen } = useUIStore();
  const { notificationCount } = useUserStore();

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/5 bg-background/50 backdrop-blur-xl px-6 sticky top-0 z-30">
      {/* Mobile Menu & Logo */}
      <div className="flex items-center gap-4 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-lg p-2 text-muted-foreground hover:bg-white/5"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/feed" className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-brand-500 fill-brand-500" />
        </Link>
      </div>

      {/* Desktop Breadcrumb/Title placeholder */}
      <div className="hidden lg:block">
        <h1 className="text-sm font-bold text-white tracking-tight uppercase tracking-[0.2em] opacity-50">
          Command Center
        </h1>
      </div>

      {/* Center - Global Search */}
      <div className="flex-1 max-w-2xl mx-auto px-4">
        <GlobalSearch />
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-2 md:gap-4">
        <Button variant="ghost" size="icon" className="hidden md:flex rounded-xl text-muted-foreground hover:text-white hover:bg-white/5">
          <Plus className="h-5 w-5" />
        </Button>
        
        <Link href="/dashboard/messages" className="relative p-2 text-muted-foreground hover:text-white transition-colors">
          <MessageSquare className="h-5 w-5" />
        </Link>

        <Link
          href="/dashboard/notifications"
          className="relative p-2 text-muted-foreground hover:text-white transition-colors"
        >
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] text-white font-bold">
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
