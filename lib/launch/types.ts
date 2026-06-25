export const VISIBILITIES = [
  "public",
  "members",
  "connections",
  "private",
] as const;
export type Visibility = (typeof VISIBILITIES)[number];

export const VERIFICATION_STATUSES = [
  "unverified",
  "pending",
  "trusted",
  "rejected",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const NOTIFICATION_CATEGORIES = [
  "messages",
  "connections",
  "jobs",
  "events",
  "matches",
  "product_updates",
  "security",
  "billing",
  "account",
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export const TEXT_SCALES = ["sm", "md", "lg"] as const;
export type TextScale = (typeof TEXT_SCALES)[number];

export const SUPPORTED_LOCALES = ["en"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const ACHIEVEMENT_TYPES = [
  "verified_profile",
  "first_connection",
  "first_job",
  "first_application",
  "first_event",
] as const;
export type AchievementType = (typeof ACHIEVEMENT_TYPES)[number];

export type BillingTier = "builder" | "founder" | "recruiter";
