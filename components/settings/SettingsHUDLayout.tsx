"use client";

import React from "react";
import Link from "next/link";
import { User, Sliders, Sparkles, CreditCard, UserPlus, AlertTriangle, GitBranch, Shield } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface SettingsHUDLayoutProps {
  currentTab: string;
  pendingInvitesCount: number;
  children: React.ReactNode;
}

export function SettingsHUDLayout({
  currentTab,
  pendingInvitesCount,
  children,
}: SettingsHUDLayoutProps) {
  const tabs = [
    {
      id: "profile",
      label: "Profile Identity",
      icon: User,
      href: "/dashboard/settings?tab=profile",
    },
    {
      id: "preferences",
      label: "Privacy & Prefs",
      icon: Sliders,
      href: "/dashboard/settings?tab=preferences",
    },
    {
      id: "ai-keys",
      label: "AI Credentials",
      icon: Sparkles,
      href: "/dashboard/settings?tab=ai-keys",
    },
    {
      id: "integrations",
      label: "Telemetry Ledger",
      icon: GitBranch,
      href: "/dashboard/settings?tab=integrations",
    },
    {
      id: "billing",
      label: "Billing & Trust",
      icon: CreditCard,
      href: "/dashboard/settings?tab=billing",
    },
    {
      id: "security",
      label: "Security Audit",
      icon: Shield,
      href: "/dashboard/settings?tab=security",
    },
    {
      id: "invites",
      label: "Connection Requests",
      icon: UserPlus,
      href: "/dashboard/settings?tab=invites",
      count: pendingInvitesCount,
    },
    {
      id: "danger",
      label: "Danger Zone",
      icon: AlertTriangle,
      href: "/dashboard/settings?tab=danger",
    },
  ];


  const activeTabStyle = (tabId: string) => {
    const isActive = currentTab === tabId;
    return cn(
      "flex items-center gap-3 rounded-2xl border px-5 py-3.5 text-xs font-black transition-all select-none duration-300 relative overflow-hidden group shrink-0",
      isActive
        ? "border-blue-500/25 bg-blue-500/10 text-slate-900 dark:text-white shadow-[0_8px_25px_-8px_rgba(59,130,246,0.3)]"
        : "border-transparent text-muted-foreground hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-900/40"
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      {/* Sidebar Navigation */}
      <aside className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible border-b lg:border-b-0 lg:border-r border-border/60 pb-4 lg:pb-0 lg:pr-6 scrollbar-none">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          return (
            <Link key={tab.id} href={tab.href} className={activeTabStyle(tab.id)}>
              {currentTab === tab.id && (
                <span className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r hidden lg:block" />
              )}
              <IconComponent className="h-4.5 w-4.5 group-hover:scale-105 transition-transform duration-300 shrink-0" />
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className="ml-auto rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-black text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  {tab.count}
                </span>
              )}
            </Link>
          );
        })}
      </aside>

      {/* Settings HUD Main Panel */}
      <main className="animate-rise-in min-h-[400px]">
        {children}
      </main>
    </div>
  );
}
