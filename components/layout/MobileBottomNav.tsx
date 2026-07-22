"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Briefcase, Home, MessageSquare, Search } from "lucide-react";
import { motion } from "framer-motion";

const nav = [
  { href: "/dashboard/feed", label: "Feed", icon: Home },
  { href: "/dashboard/search", label: "Discover", icon: Search },
  { href: "/dashboard/jobs", label: "Jobs", icon: Briefcase },
  { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/notifications", label: "Alerts", icon: Bell },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed bottom-4 left-4 right-4 z-40 rounded-[1.5rem] border border-border/80 bg-card/90 shadow-depth-2 backdrop-blur-3xl lg:hidden overflow-hidden"
    >
      <div className="grid grid-cols-5 p-1 relative">
        {nav.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className="relative flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 text-[9px] font-black uppercase tracking-wider transition-all"
            >
              {active && (
                <motion.div
                  layoutId="mobileNavActiveBg"
                  className="absolute inset-0 bg-blue-500/10 rounded-xl -z-10"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              
              <motion.div
                whileTap={{ scale: 0.8 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                className={active ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"}
              >
                <Icon className="h-4.5 w-4.5" />
              </motion.div>

              <span className={`text-[8.5px] font-bold ${active ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
