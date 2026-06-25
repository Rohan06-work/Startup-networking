import type {
  NotificationCategory,
  Visibility,
} from "@/lib/launch/types";

export interface VisibilityContext {
  visibility: Visibility;
  viewerId: string | null;
  ownerId: string;
  isConnected: boolean;
}

export interface NotificationPreferenceMap {
  messages: boolean;
  connections: boolean;
  jobs: boolean;
  events: boolean;
  matches: boolean;
  product_updates: boolean;
}

const MANDATORY_NOTIFICATION_CATEGORIES = new Set<NotificationCategory>([
  "security",
  "billing",
  "account",
]);

export function canViewVisibility({
  visibility,
  viewerId,
  ownerId,
  isConnected,
}: VisibilityContext): boolean {
  if (viewerId === ownerId) return true;
  if (visibility === "public") return true;
  if (!viewerId) return false;
  if (visibility === "members") return true;
  if (visibility === "connections") return isConnected;
  return false;
}

export function shouldDeliverNotification(
  category: NotificationCategory,
  preferences: NotificationPreferenceMap,
): boolean {
  if (MANDATORY_NOTIFICATION_CATEGORIES.has(category)) return true;
  return preferences[category as keyof NotificationPreferenceMap] ?? true;
}

interface ProfileCompletionInput {
  role: string;
  onboarding_goal: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  website: string | null;
  tagsCount: number;
  startupCount: number;
}

export interface ProfileCompletion {
  requiredComplete: boolean;
  percent: number;
  missing: string[];
}

export function getProfileCompletion(
  profile: ProfileCompletionInput,
): ProfileCompletion {
  const requiredChecks = [
    Boolean(profile.role),
    Boolean(profile.onboarding_goal),
  ];
  const optionalChecks = [
    { complete: Boolean(profile.bio?.trim()), label: "Add a short bio" },
    { complete: Boolean(profile.location?.trim()), label: "Add your location" },
    { complete: Boolean(profile.avatar_url), label: "Add a profile photo" },
    {
      complete: Boolean(
        profile.linkedin_url || profile.github_url || profile.website,
      ),
      label: "Link a professional account",
    },
    { complete: profile.tagsCount > 0, label: "Add skills or interests" },
    {
      complete: profile.role !== "founder" || profile.startupCount > 0,
      label: "Add your startup",
    },
  ];
  const completed =
    requiredChecks.filter(Boolean).length +
    optionalChecks.filter((check) => check.complete).length;
  const total = requiredChecks.length + optionalChecks.length;

  return {
    requiredComplete: requiredChecks.every(Boolean),
    percent: Math.round((completed / total) * 100),
    missing: optionalChecks
      .filter((check) => !check.complete)
      .map((check) => check.label),
  };
}
