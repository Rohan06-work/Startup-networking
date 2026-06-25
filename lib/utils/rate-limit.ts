import { createAdminClient } from "@/lib/supabase/server";

export async function checkRateLimit(
  key: string,
  limit: number = 5,
  windowSeconds: number = 60,
): Promise<{ success: boolean; error?: string; retryAfter?: number }> {
  const admin = await createAdminClient();
  const client = admin as any;
  const { data, error } = await client.rpc("consume_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (!error) {
    const result = Array.isArray(data) ? data[0] : data;
    return result?.allowed
      ? { success: true }
      : {
          success: false,
          error: "Too many requests",
          retryAfter: result?.retry_after ?? windowSeconds,
        };
  }

  // Keep existing deployments functional until migration 038 is applied.
  if (error.code !== "PGRST202" && error.code !== "42883") {
    console.error("Atomic rate-limit check failed", { code: error.code });
    return { success: false, error: "Unable to verify request limit" };
  }

  return checkLegacyRateLimit(client, key, limit, windowSeconds);
}

async function checkLegacyRateLimit(
  client: any,
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<{ success: boolean; error?: string; retryAfter?: number }> {
  const now = new Date();
  const windowMs = windowSeconds * 1000;
  const windowStartedAt = new Date(
    Math.floor(now.getTime() / windowMs) * windowMs,
  );
  const expiresAt = new Date(windowStartedAt.getTime() + windowMs);
  const { data: existing, error: readError } = await client
    .from("rate_limits")
    .select("request_count")
    .eq("key", key)
    .eq("window_started_at", windowStartedAt.toISOString())
    .maybeSingle();
  if (readError) {
    console.error("Rate-limit lookup failed", { code: readError.code });
    return { success: false, error: "Unable to verify request limit" };
  }

  const nextCount = (existing?.request_count ?? 0) + 1;
  if (nextCount > limit) {
    return {
      success: false,
      error: "Too many requests",
      retryAfter: Math.max(
        1,
        Math.ceil((expiresAt.getTime() - now.getTime()) / 1000),
      ),
    };
  }

  const { error: writeError } = await client.from("rate_limits").upsert({
    key,
    window_started_at: windowStartedAt.toISOString(),
    request_count: nextCount,
    expires_at: expiresAt.toISOString(),
  });
  if (writeError) {
    console.error("Rate-limit update failed", { code: writeError.code });
    return { success: false, error: "Unable to verify request limit" };
  }

  return { success: true };
}
