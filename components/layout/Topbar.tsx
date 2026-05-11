"use client";

import Link from "next/link";
import { Menu, Bell, Zap } from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { useUserStore } from "@/stores/useUserStore";
import { cn } from "@/lib/utils/helpers";

export function Topbar() {
  const { setSidebarOpen } = useUIStore();
  const { notificationCount } = useUserStore();

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 lg:hidden">
      <button
        onClick={() => setSidebarOpen(true)}
        className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
      >
        <Menu className="h-5 w-5" />
      </button>

      <Link href="/feed" className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
          <Zap className="h-3.5 w-3.5 text-primary-foreground fill-primary-foreground" />
        </div>
        <span className="text-lg font-bold tracking-tight">StartupNet</span>
      </Link>

      <Link
        href="/notifications"
        className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted"
      >
        <Bell className="h-5 w-5" />
        {notificationCount > 0 && (
          <span
            className={cn(
              "absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] text-white"
            )}
          >
            {notificationCount > 9 ? "9+" : notificationCount}
          </span>
        )}
      </Link>
    </header>
  );
}
