"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export async function logSecurityEvent(
  userId: string,
  eventType: string,
  description: string
) {
  try {
    // Use the admin/service-role client so security logs can always be written,
    // even during signup when the user session cookie hasn't been set yet (RLS bypass).
    const supabase = await createAdminClient();
    let reqHeaders = null;
    try {
      reqHeaders = await headers();
    } catch {
      // Fallback if headers() is called outside of request context (e.g. testing or build prerendering)
    }

    const ipAddress = reqHeaders ? (reqHeaders.get("x-forwarded-for")?.split(",")[0] || null) : null;
    const userAgent = reqHeaders ? (reqHeaders.get("user-agent") || null) : null;

    const { error } = await supabase.from("user_security_logs").insert({
      user_id: userId,
      event_type: eventType,
      description,
      ip_address: ipAddress,
      user_agent: userAgent,
    });

    if (error) {
      console.error("Failed to insert security log:", error);
      return { error: error.message };
    }
    return { success: true };
  } catch (e: any) {
    console.error("logSecurityEvent error:", e);
    return { error: e.message };
  }
}

export async function getUserSecurityLogs() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data, error } = await supabase
      .from("user_security_logs" as any)
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;

    return { data, error: null };
  } catch (e: any) {
    console.error("getUserSecurityLogs error:", e);
    return { data: null, error: e.message };
  }
}
