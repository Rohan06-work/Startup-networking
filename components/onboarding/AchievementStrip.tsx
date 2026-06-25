import { BadgeCheck, BriefcaseBusiness, CalendarCheck, Handshake, Send } from "lucide-react";
import type { AchievementType } from "@/lib/launch/types";

const achievementCopy: Record<
  AchievementType,
  { label: string; icon: typeof BadgeCheck }
> = {
  verified_profile: { label: "Trusted profile", icon: BadgeCheck },
  first_connection: { label: "First connection", icon: Handshake },
  first_job: { label: "First job posted", icon: BriefcaseBusiness },
  first_application: { label: "First application", icon: Send },
  first_event: { label: "Community participant", icon: CalendarCheck },
};

export function AchievementStrip({
  achievements,
}: {
  achievements: AchievementType[];
}) {
  if (achievements.length === 0) return null;

  return (
    <aside aria-label="Achievements" className="mx-4 mt-2 flex flex-wrap gap-2 sm:mx-6">
      {achievements.map((achievement) => {
        const copy = achievementCopy[achievement];
        const Icon = copy.icon;
        return (
          <span
            key={achievement}
            className="inline-flex min-h-9 items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 text-xs font-black text-emerald-700 dark:text-emerald-300"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {copy.label}
          </span>
        );
      })}
    </aside>
  );
}
