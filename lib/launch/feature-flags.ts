import { createAdminClient } from "@/lib/supabase/server";

export type LaunchFeatureFlag =
  | "billing"
  | "verification_badges"
  | "advanced_search"
  | "achievements";

export async function isFeatureEnabled(flag: LaunchFeatureFlag) {
  const admin = await createAdminClient();
  const { data, error } = await (admin as any)
    .from("feature_flags")
    .select("enabled")
    .eq("key", flag)
    .maybeSingle();
  if (error) {
    console.error("Feature flag lookup failed", { flag, code: error.code });
    return false;
  }
  return data?.enabled === true;
}
