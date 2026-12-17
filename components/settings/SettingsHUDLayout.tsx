"use client";

import React from "react";
import Link from "next/link";
import {
  User,
  Sliders,
  Sparkles,
  CreditCard,
  UserPlus,
  AlertTriangle,
  GitBranch,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface SettingsCategory {
  title: string;
  items: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    href: string;
    count?: number;
  }>;
}

interface SettingsHUDLayoutProps {
  currentTab: string;
  pendingInvitesCount: number;
  profile?: any;
  userEmail?: string | null;
  profileCompletion?: {
    percent: number;
    missing: string[];
  } | null;
  children: React.ReactNode;
}

export function SettingsHUDLayout({
  currentTab,
  pendingInvitesCount,
  children,
}: SettingsHUDLayoutProps) {
  const categories: SettingsCategory[] = [
    {
      title: "Account",
      items: [
        {
          id: "profile",
          label: "Profile",
          icon: User,
          href: "/dashboard/settings?tab=profile",
        },
        {
          id: "preferences",
          label: "Privacy & Notifications",
          icon: Sliders,
          href: "/dashboard/settings?tab=preferences",
        },
        {
          id: "invites",
          label: "Connection Requests",
          icon: UserPlus,
          href: "/dashboard/settings?tab=invites",
          count: pendingInvitesCount,
        },
      ],
    },
    {
      title: "Workspace",
      items: [
        {
          id: "ai-keys",
          label: "AI Keys",
          icon: Sparkles,
          href: "/dashboard/settings?tab=ai-keys",
        },
        {
          id: "integrations",
          label: "Integrations",
          icon: GitBranch,
          href: "/dashboard/settings?tab=integrations",
        },
        {
          id: "billing",
          label: "Billing & Verification",
          icon: CreditCard,
          href: "/dashboard/settings?tab=billing",
        },
      ],
    },
    {
      title: "Safety",
      items: [
        {
          id: "security",
          label: "Security Activity",
          icon: Shield,
          href: "/dashboard/settings?tab=security",
        },
        {
          id: "danger",
          label: "Data & Account",
          icon: AlertTriangle,
          href: "/dashboard/settings?tab=danger",
        },
      ],
    },
  ];

  const allTabs = categories.flatMap((cat) => cat.items);

  return (
    <div className="space-y-6">
      {/* Mobile/Tablet Horizontal Tabs */}
      <div className="lg:hidden">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-border/70 hide-scrollbar">
          {allTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors shrink-0",
                  isActive
                    ? "bg-muted text-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {tab.count}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[220px_1fr] items-start">
        {/* Minimal Left Navigation Rail */}
        <aside className="hidden lg:block sticky top-24 text-left">
          <nav className="space-y-6" aria-label="Account Settings Navigation">
            {categories.map((category) => (
              <div key={category.title} className="space-y-1">
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {category.title}
                </p>
                {category.items.map((tab) => {
                  const IconComponent = tab.icon;
                  const isActive = currentTab === tab.id;
                  const isDanger = tab.id === "danger";
                  return (
                    <Link
                      key={tab.id}
                      href={tab.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-colors select-none",
                        isActive
                          ? "bg-muted/90 font-semibold text-foreground shadow-2xs"
                          : isDanger
                            ? "font-medium text-muted-foreground hover:bg-red-500/5 hover:text-red-600 dark:hover:text-red-400"
                            : "font-medium text-muted-foreground hover:bg-muted/45 hover:text-foreground",
                      )}
                    >
                      <IconComponent
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive
                            ? "text-foreground"
                            : isDanger
                              ? "text-muted-foreground group-hover:text-red-500"
                              : "text-muted-foreground/80",
                        )}
                      />
                      <span className="flex-1 truncate">{tab.label}</span>

                      {tab.count !== undefined && tab.count > 0 && (
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
                          {tab.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Minimal Content Surface */}
        <main className="min-w-0 animate-rise-in">{children}</main>
      </div>
    </div>
  );
}
