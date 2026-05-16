"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Rocket,
  Briefcase,
  Users,
  Network,
  MessageSquare,
  Bell,
  Shield,
  Settings,
  Plus,
  ChevronLeft,
  Zap,
  Cpu,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Avatar } from "@/components/shared/Avatar";
import { useUIStore } from "@/stores/useUIStore";
import { useUserStore } from "@/stores/useUserStore";
import { signOut } from "@/lib/actions/auth.actions";
import type { Profile } from "@/types/app.types";
import { motion, AnimatePresence } from "framer-motion";

const iconMap = {
  dashboard: LayoutDashboard,
  rocket: Rocket,
  briefcase: Briefcase,
  users: Users,
  cpu: Cpu,
  network: Network,
  message: MessageSquare,
  bell: Bell,
  shield: Shield,
} as const;

type NavIconKey = keyof typeof iconMap;

const navItems: Array<{ href: string; label: string; icon: NavIconKey }> = [
  { href: "/dashboard/feed", label: "Feed", icon: "dashboard" },
  { href: "/dashboard/startups", label: "Startups", icon: "rocket" },
  { href: "/dashboard/jobs", label: "Jobs", icon: "briefcase" },
  { href: "/dashboard/founders", label: "Founders", icon: "users" },
  { href: "/dashboard/network-map", label: "Network Map", icon: "network" },
  { href: "/dashboard/ai-shipyard", label: "AI Shipyard", icon: "cpu" },
  { href: "/dashboard/messages", label: "Messages", icon: "message" },
  { href: "/dashboard/notifications", label: "Notifications", icon: "bell" },
];

interface SidebarProps {
  profile: Profile | null;
  isAdmin?: boolean;
}

export function Sidebar({ profile, isAdmin = false }: SidebarProps) {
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
          "fixed left-0 top-0 z-30 flex h-full flex-col border-r border-border/80 bg-background/80 backdrop-blur-2xl transition-all duration-300",
          sidebarOpen ? "w-64" : "w-16",
          "lg:relative lg:z-auto"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border/80">
          <AnimatePresence mode="wait">
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <Link href="/" className="flex items-center gap-2 group">
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500 shadow-[0_12px_22px_-14px_rgba(59,130,246,0.95)]">
                    <Zap className="h-4 w-4 text-white fill-white" />
                  </div>
                  <span className="text-lg font-bold tracking-tight text-foreground">StartupSync</span>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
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
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 py-4"
            >
              <Link
                href="/dashboard/startups/new"
                className="group flex items-center justify-center gap-2 w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 shadow-[0_14px_22px_-14px_rgba(37,99,235,0.95)] transition-all"
              >
                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                New Startup
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav */}
        <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto mt-2">
          {[...navItems, ...(isAdmin ? [{ href: "/dashboard/admin", label: "Admin", icon: "shield" as const }] : [])].map(({ href, label, icon }) => {
            const isActive = pathname.startsWith(href);
            const showBadge = href === "/dashboard/notifications" && notificationCount > 0;
            const Icon = iconMap[icon];

            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all relative overflow-hidden",
                  isActive
                    ? "bg-brand-500/10 text-brand-300"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 border-l-2 border-brand-500 bg-gradient-to-r from-brand-500/15 via-brand-500/5 to-transparent"
                  />
                )}
                <Icon className={cn("h-5 w-5 shrink-0 relative z-10", isActive ? "text-brand-400" : "group-hover:text-foreground")} />
                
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
        <div className="border-t border-border/80 px-3 py-4 space-y-2 bg-background/60">
          <Link
            href="/dashboard/settings"
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              pathname.startsWith("/dashboard/settings") 
                ? "bg-muted text-foreground" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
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
              <Link href="/dashboard/settings" aria-label="Open profile settings">
                <Avatar
                  src={profile.avatar_url}
                  name={profile.full_name}
                  size="sm"
                  className="ring-2 ring-transparent hover:ring-brand-500 transition-all cursor-pointer"
                />
              </Link>
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="flex-1 min-w-0 overflow-hidden"
                  >
                    <Link href="/dashboard/settings" className="block truncate text-sm font-semibold text-foreground hover:text-brand-400 transition-colors">
                      {profile.full_name}
                    </Link>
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
