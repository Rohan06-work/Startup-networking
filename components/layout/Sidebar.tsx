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
  ChevronDown,
  ChevronUp,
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
  Calculator,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Avatar } from "@/components/shared/Avatar";
import { Logo } from "@/components/shared/Logo";
import { useUIStore } from "@/stores/useUIStore";
import { useUserStore } from "@/stores/useUserStore";
import { signOut } from "@/lib/actions/auth.actions";
import type { Profile } from "@/types/app.types";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { UserStatusBadge } from "@/components/shared/UserStatusBadge";
import { StatusPicker } from "@/components/shared/StatusPicker";
import { isRouteActive } from "@/lib/navigation/experience";
import type { ProfileCompletion } from "@/lib/launch/policies";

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
  calculator: Calculator,
  barChart: BarChart3,
} as const;

type NavIconKey = keyof typeof iconMap;

// ── Core navigation (Founder discovery central) ───────────────────────────────
const coreNavItems: Array<{ href: string; label: string; icon: NavIconKey; badge?: string }> = [
  { href: "/dashboard",             label: "Home",          icon: "dashboard" },
  { href: "/dashboard/founders",    label: "Founders",      icon: "userRoundSearch" },
  { href: "/dashboard/search",      label: "Discover",      icon: "search" },
  { href: "/dashboard/matches",     label: "Co-Founders",   icon: "sparkles" },
  { href: "/dashboard/jobs",        label: "Jobs & Equity", icon: "briefcase" },
  { href: "/dashboard/connections", label: "Network",       icon: "network" },
  { href: "/dashboard/messages",    label: "Messages",      icon: "message" },
  { href: "/dashboard/feed",        label: "Feed",          icon: "zap" },
];

// ── Startup & Execution OS ───────────────────────────────────────────────────
const startupOsItems: Array<{ href: string; label: string; icon: NavIconKey; badge?: string }> = [
  { href: "/dashboard/startups",        label: "Startups",       icon: "building" },
  { href: "/dashboard/recruiting",      label: "Hiring Room",    icon: "userPlus" },
  { href: "/dashboard/pitch-validator", label: "Pitch AI",       icon: "lightbulb", badge: "AI" },
  { href: "/dashboard/runway",          label: "Runway Studio",  icon: "calculator" },
];

// ── Network & Ecosystem ──────────────────────────────────────────────────────
const ecosystemItems: Array<{ href: string; label: string; icon: NavIconKey; badge?: string }> = [
  { href: "/dashboard/sandbox",       label: "Trial Sandbox",      icon: "shield", badge: "Trial" },
  { href: "/dashboard/warm-intros",   label: "Warm Intros",        icon: "handshake" },
  { href: "/dashboard/bounties",      label: "Bounty Arena",       icon: "zap" },
  { href: "/dashboard/community",     label: "Community",          icon: "hash" },
  { href: "/dashboard/events",        label: "Events",             icon: "calendar" },
  { href: "/dashboard/leaderboards",  label: "Standings (Opt-in)", icon: "trophy" },
];

interface SidebarProps {
  profile: Profile | null;
  isAdmin?: boolean;
  unreadMessagesCount?: number;
  profileCompletion?: ProfileCompletion | null;
}

export function Sidebar({
  profile,
  isAdmin = false,
  unreadMessagesCount = 0,
  profileCompletion = null,
}: SidebarProps) {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { notificationCount } = useUserStore();
  const [statusPickerOpen, setStatusPickerOpen] = useState(false);
  const isSubrouteActive = [...startupOsItems, ...ecosystemItems].some((item) =>
    isRouteActive(pathname, item.href),
  );
  const [moreToolsOpen, setMoreToolsOpen] = useState(false);
  const showMoreTools = moreToolsOpen || isSubrouteActive;

  const planTier = (profile as any)?.subscription_tier || profile?.billing_tier || "free";
  const isPro = planTier === "pro" || planTier === "enterprise" || planTier === "founder";

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-20 bg-background/80 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        style={{ width: sidebarOpen ? 264 : 72 }}
        className={cn(
          "fixed left-0 top-0 z-30 flex h-full flex-col border-r border-border/80 bg-card/95 dark:bg-background/90 backdrop-blur-md shadow-xl transition-[width,transform] duration-200 ease-out lg:relative lg:z-auto lg:m-4 lg:h-[calc(100vh-2rem)] lg:rounded-synapse lg:border lg:border-border/80 dark:lg:border-white/10",
          !sidebarOpen && "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo & Plan Header */}
        <div className="relative flex h-20 items-center justify-between gap-2 border-b border-border/80 dark:border-slate-800/80 px-3.5">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />
          {sidebarOpen && (
            <div className="min-w-0 flex-1 overflow-hidden whitespace-nowrap flex items-center gap-1.5">
              <Link href="/" className="min-w-0 block group shrink-0">
                <Logo size="sm" />
              </Link>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Collapse navigation" : "Expand navigation"}
            aria-expanded={sidebarOpen}
            className={cn(
              "shrink-0 rounded-xl border border-border/70 bg-card/55 p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              !sidebarOpen && "mx-auto",
            )}
          >
            <ChevronLeft
              className={cn(
                "h-4 w-4 transition-transform duration-200",
                !sidebarOpen && "rotate-180",
              )}
            />
          </button>
        </div>

        {/* Upgrade Banner for Free Users */}
        {!isPro && sidebarOpen && (
          <div className="px-3 pt-3">
            <Link
              href="/pricing"
              className="group flex items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 p-3 text-xs font-bold text-amber-700 dark:text-amber-400 shadow-sm hover:border-amber-500/50 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
                <span className="truncate">Upgrade to Pro</span>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500 text-amber-950 px-2 py-0.5 rounded-full shadow-xs">
                PRO
              </span>
            </Link>
          </div>
        )}

        {/* New startup CTA */}
        <div className="px-3 py-3 flex justify-center">
          <Link
            href="/dashboard/startups/new"
            className={cn(
              "group flex items-center justify-center gap-2 rounded-xl border border-border bg-foreground text-background dark:bg-white dark:text-black font-bold shadow-sm transition-colors hover:opacity-90",
              sidebarOpen ? "w-full px-4 py-2.5 text-xs" : "h-10 w-10 p-0",
            )}
            title="New Startup"
          >
            <Plus className="h-4 w-4 shrink-0" />
            {sidebarOpen && <span className="whitespace-nowrap">New Startup</span>}
          </Link>
        </div>

        {/* Nav */}
        <nav className="mt-1 flex-1 overflow-y-auto px-3 py-2 space-y-1 hide-scrollbar">
          {sidebarOpen && (
            <p className="px-3 pb-1 pt-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
              Core Navigation
            </p>
          )}
          {[
            ...coreNavItems,
            ...(isAdmin ? [{ href: "/dashboard/admin", label: "Admin Panel", icon: "shield" as const }] : []),
          ].map(({ href, label, icon, badge }) => {
            const isActive =
              href === "/dashboard" ? pathname === "/dashboard" : isRouteActive(pathname, href);
            const showNotifBadge = href === "/dashboard/notifications" && notificationCount > 0;
            const showMsgBadge = href === "/dashboard/messages" && unreadMessagesCount > 0;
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
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 border border-blue-500/30 dark:border-blue-400/30 bg-gradient-to-r from-blue-500/10 to-indigo-500/5 rounded-xl shadow-sm"
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 ease-out",
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-muted-foreground dark:text-zinc-500 group-hover:text-foreground group-hover:scale-105",
                  )}
                />
                {sidebarOpen && (
                  <span className="relative z-10 flex-1 whitespace-nowrap text-xs font-bold">
                    {label}
                  </span>
                )}
                {badge && sidebarOpen && (
                  <span className="relative z-10 ml-auto rounded-full bg-blue-100 dark:bg-blue-900/40 px-2 py-0.5 text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                    {badge}
                  </span>
                )}
                {showNotifBadge && sidebarOpen && (
                  <span className="relative z-10 ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-black text-white">
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </span>
                )}
                {showMsgBadge && sidebarOpen && (
                  <span className="relative z-10 ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-black text-white">
                    {unreadMessagesCount > 99 ? "99+" : unreadMessagesCount}
                  </span>
                )}
                {(showNotifBadge || showMsgBadge) && !sidebarOpen && (
                  <div className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
                )}
              </Link>
            );
          })}

          {/* ── EXTENDED TOOLS ACCORDION ─────────────────────── */}
          <div className="pt-2">
            {sidebarOpen ? (
              <button
                type="button"
                onClick={() => setMoreToolsOpen(!showMoreTools)}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground/80 hover:text-foreground rounded-lg hover:bg-muted/40 transition-colors group cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                  Ecosystem &amp; Tools
                </span>
                {showMoreTools ? (
                  <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                ) : (
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-muted/70 font-bold text-muted-foreground">
                      +{startupOsItems.length + ecosystemItems.length}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                )}
              </button>
            ) : (
              <div className="my-2 mx-3 h-px bg-border/50" />
            )}

            {(showMoreTools || !sidebarOpen) && (
              <div className="space-y-1">
                {sidebarOpen && (
                  <p className="px-3 pt-2 pb-1 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">
                    Execution OS
                  </p>
                )}
                {startupOsItems.map(({ href, label, icon, badge }) => {
                  const isActive = isRouteActive(pathname, href);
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
                          layoutId="sidebar-active-os"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 border border-violet-500/30 dark:border-violet-500/30 bg-gradient-to-r from-violet-500/10 to-indigo-500/5 rounded-xl shadow-sm"
                        />
                      )}
                      <Icon
                        className={cn(
                          "relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 ease-out",
                          isActive
                            ? "text-violet-600 dark:text-violet-400"
                            : "text-muted-foreground group-hover:text-foreground group-hover:scale-105",
                        )}
                      />
                      {sidebarOpen && (
                        <span className="relative z-10 whitespace-nowrap text-xs font-bold">
                          {label}
                        </span>
                      )}
                      {badge && sidebarOpen && (
                        <span className="relative z-10 ml-auto rounded-full bg-orange-100 dark:bg-orange-950/40 px-2 py-0.5 text-[9px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-wide">
                          {badge}
                        </span>
                      )}
                    </Link>
                  );
                })}

                {sidebarOpen && (
                  <p className="px-3 pt-2 pb-1 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">
                    Ecosystem
                  </p>
                )}
                {ecosystemItems.map(({ href, label, icon, badge }) => {
                  const isActive = isRouteActive(pathname, href);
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
                          layoutId="sidebar-active-eco"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 border border-emerald-500/30 dark:border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-teal-500/5 rounded-xl shadow-sm"
                        />
                      )}
                      <Icon
                        className={cn(
                          "relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 ease-out",
                          isActive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground group-hover:text-foreground group-hover:scale-105",
                        )}
                      />
                      {sidebarOpen && (
                        <span className="relative z-10 whitespace-nowrap text-xs font-bold">
                          {label}
                        </span>
                      )}
                      {badge && sidebarOpen && (
                        <span className="relative z-10 ml-auto rounded-full bg-emerald-100 dark:bg-emerald-950/40 px-2 py-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                          {badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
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
              isRouteActive(pathname, "/dashboard/settings")
                ? "nav-item-active"
                : "nav-item-muted",
            )}
          >
            <Settings
              className={cn(
                "relative z-10 h-5 w-5 shrink-0 transition-transform duration-300 ease-out",
                isRouteActive(pathname, "/dashboard/settings")
                  ? "text-blue-700 dark:text-blue-400 fill-blue-500/15"
                  : "text-muted-foreground group-hover:text-foreground group-hover:rotate-45",
              )}
            />
            {sidebarOpen && <span className="whitespace-nowrap text-xs font-bold">Settings</span>}
          </Link>

          {profile && (
            <div className="relative">
              <div
                className={cn(
                  "flex items-center gap-3",
                  sidebarOpen
                    ? "p-2.5 mt-2 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-100/70 dark:bg-card/60 shadow-xs"
                    : "justify-center px-0 py-2 mt-2",
                )}
              >
                <div
                  className="relative cursor-pointer group/avatar"
                  onClick={() => setStatusPickerOpen(true)}
                >
                  <Avatar
                    src={profile.avatar_url}
                    name={profile.full_name}
                    size="sm"
                    className="cursor-pointer ring-2 ring-transparent transition-all group-hover/avatar:ring-blue-400"
                  />
                  <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-background border border-border text-[9px] shadow-sm">
                    {profile.custom_status_emoji || "💬"}
                  </span>
                </div>
                {sidebarOpen && (
                  <div className="flex-1 min-w-0 overflow-hidden flex flex-col gap-0.5 text-left">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Link
                        href={profile.username ? `/dashboard/founders/${profile.username}` : "/dashboard/settings"}
                        className="block truncate text-xs font-black text-foreground transition-colors hover:text-blue-500 leading-none"
                      >
                        {profile.full_name}
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStatusPickerOpen(true)}
                      className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground text-left max-w-full truncate"
                    >
                      <UserStatusBadge
                        emoji={profile.custom_status_emoji}
                        text={profile.custom_status_text || "Set status"}
                        showText={true}
                      />
                    </button>

                    <div className="flex items-center justify-between gap-1.5 mt-1.5 pr-1">
                      <span
                        className={cn(
                          "text-[8px] font-black uppercase tracking-wider rounded px-1.5 py-0.5 border leading-none truncate",
                          profile.billing_tier === "founder" &&
                            "bg-blue-500/10 text-blue-600 border-blue-500/25 dark:text-blue-400",
                          profile.billing_tier === "recruiter" &&
                            "bg-amber-500/10 text-amber-600 border-amber-500/25 dark:text-amber-400",
                          (!profile.billing_tier || profile.billing_tier === "builder") &&
                            "bg-slate-200/60 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border-slate-300 dark:border-zinc-700",
                        )}
                      >
                        {profile.billing_tier || "Builder"}
                      </span>

                      <button
                        type="button"
                        onClick={() => signOut()}
                        className="text-[10px] font-bold text-muted-foreground hover:text-red-500 transition-colors shrink-0"
                      >
                        Sign out
                      </button>
                    </div>

                    {profileCompletion && profileCompletion.percent < 100 && (
                      <div className="relative group/completion mt-2.5 pt-2 border-t border-border/60">
                        <Link
                          href="/dashboard/settings?tab=profile"
                          className="block space-y-1"
                        >
                          <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground group-hover/completion:text-foreground transition-colors">
                            <span>Profile setup</span>
                            <span className="font-mono font-bold text-foreground">{profileCompletion.percent}%</span>
                          </div>
                          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-blue-500 transition-all duration-300"
                              style={{ width: `${profileCompletion.percent}%` }}
                            />
                          </div>
                        </Link>
                        {profileCompletion.missing.length > 0 && (
                          <div className="pointer-events-none opacity-0 translate-y-1 group-hover/completion:opacity-100 group-hover/completion:translate-y-0 group-hover/completion:pointer-events-auto group-focus-within/completion:opacity-100 group-focus-within/completion:translate-y-0 group-focus-within/completion:pointer-events-auto transition-all duration-150 absolute left-0 bottom-full mb-2 w-56 rounded-xl border border-border bg-white dark:bg-zinc-950 p-3 shadow-2xl z-50">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                              Next to reach 100%
                            </p>
                            <ul className="space-y-1">
                              {profileCompletion.missing.slice(0, 3).map((item) => (
                                <li key={item} className="text-[11px] text-foreground flex items-center gap-1.5">
                                  <span className="h-1 w-1 rounded-full bg-blue-500 shrink-0" />
                                  <span className="truncate">{item}</span>
                                </li>
                              ))}
                            </ul>
                            <Link
                              href="/dashboard/settings?tab=profile"
                              className="mt-2 inline-block text-[10px] font-bold text-blue-500 hover:underline"
                            >
                              Finish in Profile &rarr;
                            </Link>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              {statusPickerOpen && (
                <StatusPicker onClose={() => setStatusPickerOpen(false)} />
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
