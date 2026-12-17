"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Briefcase,
  Cpu,
  CreditCard,
  FileText,
  Inbox,
  LayoutDashboard,
  Rocket,
  Shield,
  Sliders,
  Sparkles,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";

export interface AdminNavGroup {
  title: string;
  items: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    count?: number;
  }>;
}

interface AdminShellProps {
  currentTab: string;
  counts?: {
    pendingBacklog?: number;
    openIssues?: number;
    unreadContacts?: number;
  };
  children: React.ReactNode;
}

export function AdminShell({
  currentTab,
  counts = {},
  children,
}: AdminShellProps) {
  const groups: AdminNavGroup[] = [
    {
      title: "Operations",
      items: [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        { id: "analytics", label: "Analytics & Cohorts", icon: BarChart3 },
        { id: "monitor", label: "Live Telemetry", icon: Activity },
      ],
    },
    {
      title: "Users & Governance",
      items: [
        {
          id: "control",
          label: "Users, Flags & Trust",
          icon: Sliders,
          count: counts.pendingBacklog,
        },
        { id: "billing", label: "Billing & Plans", icon: CreditCard },
      ],
    },
    {
      title: "Ecosystem & Features",
      items: [
        { id: "ecosystem", label: "Ventures, Bounties & Trials", icon: Rocket, badge: "All" },
        { id: "community", label: "Reviews, Events & Launches", icon: Sparkles },
        { id: "blogs", label: "Blog Publisher", icon: BookOpen },
        {
          id: "contact",
          label: "Contact Inbox",
          icon: Inbox,
          count: counts.unreadContacts,
        },
      ],
    },
    {
      title: "System & AI",
      items: [
        { id: "agents", label: "AI Agents", icon: Cpu },
        { id: "orchestrator", label: "Task Orchestrator", icon: Terminal },
        { id: "security", label: "Security", icon: Shield },
        { id: "audit", label: "Audit Ledger", icon: FileText },
        {
          id: "issues",
          label: "System Issues",
          icon: AlertTriangle,
          count: counts.openIssues,
        },
      ],
    },
  ];

  const allItems = groups.flatMap((g) => g.items);
  const activeItem = allItems.find((i) => i.id === currentTab) || allItems[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 text-left">
      {/* Clean Command Header */}
      <header className="mb-8 flex flex-col gap-4 border-b border-border/70 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
              <Shield className="h-3.5 w-3.5 text-primary" />
              Platform Admin
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Control Plane
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {activeItem.label}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Manage platform entities, feature flags, trust reviews, bounties, and system diagnostics from one workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
            Public Blog
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
          >
            <LayoutDashboard className="h-3.5 w-3.5 text-muted-foreground" />
            User Dashboard
          </Link>
        </div>
      </header>

      {/* Mobile/Tablet Grouped Tab Bar */}
      <div className="mb-6 lg:hidden">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-border/70 hide-scrollbar">
          {allItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <Link
                key={item.id}
                href={`/dashboard/admin?tab=${item.id}`}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors shrink-0",
                  isActive
                    ? "bg-muted font-semibold text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Categorized Admin Shell */}
      <div className="grid gap-8 lg:grid-cols-[240px_1fr] items-start">
        <aside className="hidden lg:block sticky top-24">
          <nav className="space-y-6" aria-label="Admin Sections">
            {groups.map((group) => (
              <div key={group.title} className="space-y-1">
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {group.title}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <Link
                      key={item.id}
                      href={`/dashboard/admin?tab=${item.id}`}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-colors select-none",
                        isActive
                          ? "bg-muted/90 font-semibold text-foreground shadow-2xs"
                          : "font-medium text-muted-foreground hover:bg-muted/45 hover:text-foreground",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground/80",
                        )}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span className="rounded-md border border-border bg-background px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground">
                          {item.badge}
                        </span>
                      )}
                      {item.count !== undefined && item.count > 0 && (
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
                          {item.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 space-y-6 animate-rise-in">{children}</main>
      </div>
    </div>
  );
}
