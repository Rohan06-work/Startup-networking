"use client";

import { useEffect, useMemo, useState } from "react";
import { Award } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ProfileBadgesProps {
  userId: string;
}

interface ProfileBadge {
  id: string;
  badge_icon?: string | null;
  badge_name: string;
  badge_type?: string | null;
}

function formatBadgeType(badgeType?: string | null) {
  return badgeType?.replaceAll("_", " ") || "Community badge";
}

export function ProfileBadges({ userId }: ProfileBadgesProps) {
  const [badges, setBadges] = useState<ProfileBadge[]>([]);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let isCurrent = true;

    const fetchBadges = async () => {
      const { data } = await (supabase as any)
        .from("profile_badges")
        .select("*")
        .eq("user_id", userId);
      if (data && isCurrent) setBadges(data as ProfileBadge[]);
    };

    void fetchBadges();

    return () => {
      isCurrent = false;
    };
  }, [userId, supabase]);

  if (badges.length === 0) return null;

  return (
    <div className="rounded-[2rem] border border-border/80 bg-card p-6 text-left shadow-sm space-y-4">
      <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
        <Award className="h-4.5 w-4.5 text-blue-600" />
        <span>Credibility Badges</span>
      </h3>

      <ul className="flex flex-wrap gap-2.5" aria-label="Credibility badges">
        {badges.map((b) => (
          <li
            key={b.id}
            title={`${b.badge_name} — ${formatBadgeType(b.badge_type)}`}
            className="flex items-center gap-2 rounded-2xl border border-border/80 bg-secondary/35 px-3.5 py-2 transition-colors hover:border-primary/25 hover:bg-secondary/60"
          >
            <span className="text-xl leading-none" aria-hidden="true">{b.badge_icon || "🏆"}</span>
            <div className="min-w-0">
              <span className="text-xs font-bold block text-foreground truncate leading-none mb-0.5">
                {b.badge_name}
              </span>
              <span className="text-[10px] text-muted-foreground leading-none font-medium capitalize">
                {formatBadgeType(b.badge_type)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
