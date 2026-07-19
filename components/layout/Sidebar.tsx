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
  BookOpenCheck,
  BookOpen,
  ChevronLeft,
  Zap,
  Trophy,
  ScrollText,
  Handshake,
  UserRoundSearch,
  Star,
  Map,
  Hash,
  Cpu,
  Sparkles,
  Lightbulb,
  UserPlus,
  Telescope,
  UserCheck,
  Search,
  CalendarDays,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Avatar } from "@/components/shared/Avatar";
import { Logo } from "@/components/shared/Logo";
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
  network: Network,
  message: MessageSquare,
  bell: Bell,
  shield: Shield,
  trophy: Trophy,
  scroll: ScrollText,
  handshake: Handshake,
  userRoundSearch: UserRoundSearch,
  star: Star,
  map: Map,
  hash: Hash,
  cpu: Cpu,
  sparkles: Sparkles,
  lightbulb: Lightbulb,
  userPlus: UserPlus,
  telescope: Telescope,
  bookOpenCheck: BookOpenCheck,
  bookOpen: BookOpen,
  userCheck: UserCheck,
  search: Search,
  calendar: CalendarDays,
  building: Building2,
  zap: Zap,
} as const;

type NavIconKey = keyof typeof iconMap;

// ── Core navigation (high-frequency social & engagement habit loop) ──────────
const coreNavItems: Array<{ href: string; label: string; icon: NavIconKey; badge?: string }> = [
  { href: "/dashboard",               label: "Dashboard",      icon: "dashboard" },
  { href: "/dashboard/feed",          label: "Feed",           icon: "zap" },
  { href: "/dashboard/search",        label: "Discover",       icon: "search" },
  { href: "/dashboard/jobs",          label: "Jobs",           icon: "briefcase" },
  { href: "/dashboard/messages",      label: "Messages",       icon: "message" },
  { href: "/dashboard/notifications", label: "Notifications",  icon: "bell" },
];

// ── Founder OS (platform utilities & discovery surfaces) ─────────────────────
const founderOsItems: Array<{ href: string; label: string; icon: NavIconKey; badge?: string }> = [
  { href: "/dashboard/startups",      label: "Startups",       icon: "building" },
  { href: "/dashboard/launches",      label: "Launchpad",      icon: "rocket", badge: "New" },
  { href: "/dashboard/founders",      label: "Founders",       icon: "users" },
  { href: "/dashboard/events",        label: "Events",         icon: "calendar" },
  { href: "/dashboard/connections",   label: "My Network",     icon: "userCheck" },
  { href: "/dashboard/network-map",   label: "Ecosystem Map",  icon: "map" },
  { href: "/dashboard/community",     label: "Community Chat", icon: "hash" },
  { href: "/dashboard/recruiting",    label: "Hiring Room",    icon: "userPlus" },
  { href: "/dashboard/resources",     label: "Resources",      icon: "bookOpenCheck", badge: "Guide" },
  { href: "/dashboard/ai-tools",      label: "AI Tools",       icon: "lightbulb", badge: "Pro" },
  { href: "/dashboard/ai-shipyard",   label: "AI Shipyard",    icon: "cpu" },
  { href: "/dashboard/sandbox",       label: "Trial Sandbox",  icon: "sparkles", badge: "Beta" },
  { href: "/dashboard/sandbox/synergy-room", label: "Synergy Room", icon: "handshake", badge: "AI" },
  { href: "/dashboard/build-log",     label: "Execution Feed", icon: "zap",      badge: "New" },
  { href: "/dashboard/communities",   label: "Circles",        icon: "scroll" },
  { href: "/dashboard/warm-intros",   label: "Warm Intros",    icon: "handshake" },
  { href: "/dashboard/leaderboards",  label: "Leaderboards",   icon: "trophy" },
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
        animate={{ width: sidebarOpen ? 256 : 72 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={cn(
          "fixed left-0 top-0 z-30 flex h-full flex-col border-r border-border/70 bg-background/60 backdrop-blur-2xl shadow-[18px_0_60px_-44px_rgba(0,0,0,0.95)] lg:m-4 lg:h-[calc(100vh-2rem)] lg:rounded-[2rem] lg:border lg:border-border/80",
          "lg:relative lg:z-auto"
        )}
      >
        {/* Logo */}
        <div className="relative flex h-20 items-center justify-between border-b border-border/70 px-4">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
          <AnimatePresence mode="wait">
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <Link href="/" className="block group">
                  <Logo />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Collapse navigation" : "Expand navigation"}
            aria-expanded={sidebarOpen}
            className={cn(
              "rounded-xl border border-border/70 bg-card/55 p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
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
        <div className="px-3 py-4 flex justify-center">
          <Link
            href="/dashboard/startups/new"
            className={cn(
              "group flex items-center justify-center gap-2 rounded-xl border border-blue-600 bg-blue-600 text-white shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)] transition-all hover:bg-blue-700",
              sidebarOpen ? "w-full px-4 py-3 text-sm font-bold" : "h-10 w-10 p-0"
            )}
            title="New Startup"
          >
            <Plus className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110" />
            {sidebarOpen && (
              <span className="whitespace-nowrap">
                New Startup
              </span>
            )}
          </Link>
        </div>

        {/* Nav */}
        <nav className="mt-2 flex-1 overflow-y-auto px-3 py-2 space-y-0.5">

          {/* ── CORE ──────────────────────────────────────────────── */}
          {sidebarOpen && (
            <p className="px-3 pb-1.5 pt-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Core</p>
          )}
          {[...coreNavItems, ...(isAdmin ? [{ href: "/dashboard/admin", label: "Admin", icon: "shield" as const }] : [])].map(({ href, label, icon, badge }) => {
            const isActive = pathname.startsWith(href);
            const showNotifBadge = href === "/dashboard/notifications" && notificationCount > 0;
            const Icon = iconMap[icon as NavIconKey];
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
                title={!sidebarOpen ? label : undefined}
                className={cn("nav-item group", isActive ? "nav-item-active" : "nav-item-muted")}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 border border-blue-500/20 dark:border-blue-400/20 bg-gradient-to-r from-blue-50/80 to-blue-50/30 dark:from-blue-500/10 dark:to-blue-500/5 rounded-xl shadow-sm backdrop-blur-md"
                  />
                )}
                <Icon className={cn(
                  "relative z-10 h-5 w-5 shrink-0 transition-transform duration-300 ease-out",
                  isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-zinc-500 group-hover:text-foreground group-hover:scale-110"
                )} />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="relative z-10 flex-1 whitespace-nowrap">
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {/* Hiring badge on Jobs */}
                {badge && sidebarOpen && (
                  <span className="relative z-10 ml-auto rounded-full bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 text-[9px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-wide">
                    {badge}
                  </span>
                )}
                {showNotifBadge && sidebarOpen && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative z-10 ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-black text-white">
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </motion.span>
                )}
                {showNotifBadge && !sidebarOpen && (
                  <div className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
                )}
              </Link>
            );
          })}

          {/* ── FOUNDER OS ────────────────────────────────────────── */}
          <div className="pt-3">
            {sidebarOpen && (
              <div className="flex items-center gap-2 px-3 pb-1.5">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">More</p>
                <div className="h-px flex-1 bg-border/50" />
              </div>
            )}
            {!sidebarOpen && <div className="my-2 mx-3 h-px bg-border/50" />}
            {founderOsItems.map(({ href, label, icon, badge }) => {
              const isActive = pathname.startsWith(href);
              const Icon = iconMap[icon as NavIconKey];
              return (
                <Link
                  key={href}
                  href={href}
                  aria-label={label}
                  aria-current={isActive ? "page" : undefined}
                  title={!sidebarOpen ? label : undefined}
                  className={cn("nav-item group", isActive ? "nav-item-active" : "nav-item-muted")}
                >
                  {isActive && (
                    <motion.div layoutId="sidebar-active-os" className="absolute inset-0 border border-violet-200 dark:border-violet-900/60 bg-violet-50/30 dark:bg-violet-950/15 rounded-2xl" />
                  )}
                  <Icon className={cn(
                    "relative z-10 h-5 w-5 shrink-0 transition-all duration-300 ease-out",
                    isActive ? "text-violet-600 dark:text-violet-400" : "text-muted-foreground group-hover:text-foreground group-hover:scale-110"
                  )} />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="relative z-10 whitespace-nowrap">
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {badge && sidebarOpen && (
                    <span className="relative z-10 ml-auto rounded-full bg-orange-100 dark:bg-orange-950/40 px-2 py-0.5 text-[9px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-wide">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

        </nav>
 
        {/* Footer */}
        <div className="space-y-2 border-t border-border/70 bg-background/45 px-3 py-4">
          <Link
            href="/dashboard/settings"
            aria-label="Settings"
            title={!sidebarOpen ? "Settings" : undefined}
            className={cn(
              "nav-item group",
              pathname.startsWith("/dashboard/settings") 
                ? "nav-item-active"
                : "nav-item-muted"
            )}
          >
            <Settings
              className={cn(
                "relative z-10 h-5 w-5 shrink-0 transition-all duration-500 ease-out",
                pathname.startsWith("/dashboard/settings")
                  ? "text-blue-700 dark:text-blue-400 fill-blue-500/15"
                  : "text-muted-foreground group-hover:text-foreground group-hover:scale-110 group-hover:rotate-90"
              )}
            />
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
                  className="cursor-pointer ring-2 ring-transparent transition-all hover:ring-blue-300"
                />
              </Link>
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="flex-1 min-w-0 overflow-hidden flex flex-col gap-1 text-left"
                  >
                    <Link href="/dashboard/settings" className="block truncate text-sm font-bold text-foreground transition-colors hover:text-blue-700 leading-none">
                      {profile.full_name}
                    </Link>
                    
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className={cn(
                        "text-[8px] font-black uppercase tracking-wider rounded px-1.5 py-0.5 border leading-none shrink-0",
                        profile.billing_tier === "founder" && "bg-blue-500/10 text-blue-600 border-blue-500/25 dark:text-blue-400",
                        profile.billing_tier === "recruiter" && "bg-amber-500/10 text-amber-600 border-amber-500/25 dark:text-amber-400",
                        (!profile.billing_tier || profile.billing_tier === "builder") && "bg-slate-100 dark:bg-zinc-800 text-slate-500 border-slate-200 dark:border-zinc-700"
                      )}>
                        {profile.billing_tier || "Builder"}
                      </span>
                      
                      <button
                        onClick={() => signOut()}
                        className="text-[10px] font-bold text-muted-foreground hover:text-red-400 transition-colors shrink-0"
                      >
                        Sign out
                      </button>
                    </div>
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
