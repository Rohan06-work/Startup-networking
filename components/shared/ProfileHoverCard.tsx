"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Briefcase } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import type { Profile } from "@/types/app.types";

interface ProfileHoverCardProps {
  profile?: (Profile & { tags?: string[] }) | null;
  children: React.ReactNode;
}

export function ProfileHoverCard({ profile, children }: ProfileHoverCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  if (!profile) return <>{children}</>;

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-1/2 z-50 mb-2.5 w-72 -translate-x-1/2 rounded-2xl border border-white/10 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl pointer-events-none"
          >
            <div className="flex items-start gap-3 text-left">
              <Avatar src={profile.avatar_url} name={profile.full_name} size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-slate-950 dark:text-white truncate">
                  {profile.full_name || profile.username}
                </p>
                <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  @{profile.username}
                </p>
                {profile.role && (
                  <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-zinc-400 capitalize">
                    <Briefcase className="h-3.5 w-3.5" /> {profile.role}
                  </p>
                )}
                {profile.location && (
                  <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-zinc-500">
                    <MapPin className="h-3.5 w-3.5" /> {profile.location}
                  </p>
                )}
              </div>
            </div>

            {profile.bio && (
              <p className="mt-2 text-left text-xs text-slate-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                {profile.bio}
              </p>
            )}

            {profile.tags && profile.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1 justify-start">
                {profile.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-blue-500/10 px-2 py-0.5 text-[9px] font-bold text-blue-600 dark:text-blue-400 border border-blue-500/15"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
