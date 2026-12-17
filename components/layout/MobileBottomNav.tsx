"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Home, MessageSquare, Network, Search } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/helpers";

const nav = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/search", label: "Discover", icon: Search },
  { href: "/dashboard/jobs", label: "Jobs", icon: Briefcase },
  { href: "/dashboard/connections", label: "Network", icon: Network },
  { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
];

export function MobileBottomNav({ unreadMessagesCount = 0 }: { unreadMessagesCount?: number }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed bottom-4 left-4 right-4 z-40 rounded-2xl border border-border/80 bg-card/95 dark:border-white/[0.08] dark:bg-[#0B0E14]/95 shadow-[0_8px_32px_rgba(15,23,42,0.18)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.8)] backdrop-blur-md lg:hidden overflow-hidden"
    >
      <div className="grid grid-cols-5 p-1 relative">
        {nav.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          const showUnread = item.href === "/dashboard/messages" && unreadMessagesCount > 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className="relative flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 text-[9px] font-black uppercase tracking-wider transition-colors"
            >
              {active && (
                <motion.div
                  layoutId="mobileNavActiveBg"
                  className="absolute inset-0 bg-primary/10 dark:bg-[#1C2333] border border-primary/25 dark:border-indigo-500/30 rounded-xl -z-10 shadow-xs"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                />
              )}

              <motion.div
                whileTap={{ scale: 0.85 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className={cn("relative", active ? "text-primary dark:text-amber-400" : "text-muted-foreground")}
              >
                <Icon className="h-4.5 w-4.5" />
                {showUnread && (
                  <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-card dark:ring-[#0B0E14]" />
                )}
              </motion.div>

              <span className={cn("text-[8.5px] font-bold", active ? "text-primary dark:text-amber-400" : "text-muted-foreground")}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
