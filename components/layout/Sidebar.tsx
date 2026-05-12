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
import { motion, AnimatePresence } from "framer-motion";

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
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-20 bg-background/80 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside
        layout
        className={cn(
          "fixed left-0 top-0 z-30 flex h-full flex-col border-r border-white/5 bg-background/95 backdrop-blur-xl transition-all duration-300",
          sidebarOpen ? "w-64" : "w-16",
          "lg:relative lg:z-auto"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/5">
          <AnimatePresence mode="wait">
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <Link href="/feed" className="flex items-center gap-2 group">
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 shadow-lg shadow-brand-500/20">
                    <Zap className="h-4 w-4 text-white fill-white" />
                  </div>
                  <span className="text-lg font-bold tracking-tight text-white">StartupSync</span>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={cn(
              "rounded-lg p-1.5 hover:bg-white/5 text-muted-foreground transition-colors",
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
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 py-4"
            >
              <Link
                href="/startups/new"
                className="group flex items-center justify-center gap-2 w-full rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 shadow-lg hover:shadow-white/20 transition-all"
              >
                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                New Startup
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav */}
        <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto mt-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            const showBadge = href === "/notifications" && notificationCount > 0;

            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all relative overflow-hidden",
                  isActive
                    ? "bg-brand-500/10 text-brand-400"
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-gradient-to-r from-brand-500/10 to-transparent border-l-2 border-brand-500"
                  />
                )}
                <Icon className={cn("h-5 w-5 shrink-0 relative z-10", isActive ? "text-brand-400" : "group-hover:text-white")} />
                
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="relative z-10 whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                
                {showBadge && sidebarOpen && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="relative z-10 ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-500 px-1.5 text-xs text-white"
                  >
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </motion.span>
                )}
                
                {showBadge && !sidebarOpen && (
                  <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand-500" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/5 px-3 py-4 space-y-2 bg-background/50 backdrop-blur-md">
          <Link
            href="/dashboard/settings"
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              pathname.startsWith("/dashboard/settings") 
                ? "bg-white/10 text-white" 
                : "text-muted-foreground hover:bg-white/5 hover:text-white"
            )}
          >
            <Settings className="h-5 w-5 shrink-0 group-hover:rotate-45 transition-transform" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="whitespace-nowrap"
                >
                  Settings
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          {profile && (
            <div className={cn("flex items-center gap-3 px-3 py-2 mt-2", sidebarOpen ? "" : "justify-center px-0")}>
              <Avatar
                src={profile.avatar_url}
                name={profile.full_name}
                size="sm"
                className="ring-2 ring-transparent group-hover:ring-brand-500 transition-all cursor-pointer"
              />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="flex-1 min-w-0 overflow-hidden"
                  >
                    <p className="truncate text-sm font-semibold text-white">
                      {profile.full_name}
                    </p>
                    <button
                      onClick={() => signOut()}
                      className="text-xs text-muted-foreground hover:text-red-400 transition-colors"
                    >
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.aside>
    </>
  );
}
