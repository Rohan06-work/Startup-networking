"use client";

import { useEffect, useState } from "react";
import { Award } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ProfileBadgesProps {
  userId: string;
}

export function ProfileBadges({ userId }: ProfileBadgesProps) {
  const [badges, setBadges] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const fetchBadges = async () => {
      const { data } = await (supabase as any)
        .from("profile_badges")
        .select("*")
        .eq("user_id", userId);
      if (data) setBadges(data);
    };
    fetchBadges();
  }, [userId, supabase]);

  if (badges.length === 0) return null;

  return (
    <div className="rounded-[2rem] border border-border/80 bg-card p-6 text-left shadow-sm space-y-4">
      <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
        <Award className="h-4.5 w-4.5 text-blue-600" />
        <span>Credibility Badges</span>
      </h3>

      <div className="flex flex-wrap gap-3">
        {badges.map((b) => (
          <div
            key={b.id}
            className="flex items-center gap-2 bg-secondary/35 border border-border/80 rounded-2xl px-3.5 py-2 hover:scale-105 transition-all cursor-pointer relative group"
          >
            <span className="text-xl leading-none">{b.badge_icon || "🏆"}</span>
            <div className="min-w-0">
              <span className="text-xs font-bold block text-foreground truncate leading-none mb-0.5">
                {b.badge_name}
              </span>
              <span className="text-[9px] text-muted-foreground leading-none font-medium capitalize">
                {b.badge_type.replace("_", " ")}
              </span>
            </div>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black text-white text-[9px] font-bold py-1 px-2.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
              Ecosystem Credibility Badge
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
