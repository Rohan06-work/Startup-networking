"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Rocket,
  Briefcase,
  Users,
  MessageSquare,
  Bell,
  Settings,
  Plus,
  ChevronLeft,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Avatar } from "@/components/shared/Avatar";
import { useUIStore } from "@/stores/useUIStore";
import { useUserStore } from "@/stores/useUserStore";
import { signOut } from "@/lib/actions/auth.actions";
import type { Profile } from "@/types/app.types";

const navItems = [
  { href: "/dashboard/feed", label: "Feed", icon: LayoutDashboard },
  { href: "/dashboard/startups", label: "Startups", icon: Rocket },
  { href: "/dashboard/jobs", label: "Jobs", icon: Briefcase },
  { href: "/dashboard/founders", label: "Founders", icon: Users },
  { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
];

interface SidebarProps {
  profile: Profile | null;
}

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { notificationCount } = useUserStore();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 z-30 flex h-full flex-col border-r bg-card transition-all duration-300",
          sidebarOpen ? "w-64" : "w-16",
          "lg:relative lg:z-auto"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4 border-b">
          {sidebarOpen && (
            <Link href="/feed" className="flex items-center gap-2 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Zap className="h-4 w-4 text-primary-foreground fill-primary-foreground" />
              </div>
              <span className="text-lg font-bold tracking-tight">StartupNet</span>
            </Link>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={cn(
              "rounded-lg p-1.5 hover:bg-muted text-muted-foreground transition-colors",
              !sidebarOpen && "mx-auto"
            )}
          >
            <ChevronLeft
              className={cn(
                "h-4 w-4 transition-transform",
                !sidebarOpen && "rotate-180"
              )}
            />
          </button>
        </div>

        {/* New startup CTA */}
        {sidebarOpen && (
          <div className="px-4 py-3">
            <Link
              href="/startups/new"
              className="flex items-center gap-2 w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Startup
            </Link>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            const showBadge = href === "/notifications" && notificationCount > 0;

            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors relative",
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {sidebarOpen && <span>{label}</span>}
                {showBadge && (
                  <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1.5 text-xs text-white">
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t px-3 py-3 space-y-1">
          <Link
            href="/dashboard/settings"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
              pathname.startsWith("/dashboard/settings") && "bg-muted text-foreground"
            )}
          >
            <Settings className="h-4 w-4 shrink-0" />
            {sidebarOpen && "Settings"}
          </Link>

          {profile && (
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar
                src={profile.avatar_url}
                name={profile.full_name}
                size="sm"
              />
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium">
                    {profile.full_name}
                  </p>
                  <button
                    onClick={() => signOut()}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
