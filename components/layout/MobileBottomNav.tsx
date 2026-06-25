"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Briefcase, Home, MessageSquare, Search } from "lucide-react";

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
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-4 right-4 z-40 rounded-[1.25rem] border border-border/80 bg-card/90 shadow-sovereign backdrop-blur-3xl lg:hidden"
    >
      <div className="grid grid-cols-5 p-1">
        {nav.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 text-[9px] font-black uppercase tracking-wider transition-all relative ${
                active ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className={`h-4.5 w-4.5 transition-transform duration-300 ${active ? "scale-110 text-blue-400" : ""}`} />
              <span className="text-[8.5px]">{item.label}</span>
              {active && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
