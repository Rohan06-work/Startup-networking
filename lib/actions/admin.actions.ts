"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/app.types";

function isAdminEmail(email: string | null | undefined): boolean {
  const normalizeEmail = (value: string) => {
    const normalized = value.trim().toLowerCase();
    const [local, domain] = normalized.split("@");
    if (!local || !domain) return normalized;
    if (domain === "gmail.com" || domain === "googlemail.com") {
      const localNoPlus = local.split("+")[0].replace(/\./g, "");
      return `${localNoPlus}@gmail.com`;
    }
    return normalized;
  };

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((value) => normalizeEmail(value))
    .filter(Boolean);
  const normalizedUser = normalizeEmail(email || "");
  return adminEmails.length > 0 && adminEmails.includes(normalizedUser);
}

async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return { supabase, error: "Admin access required" };
  }

  return { supabase, error: null };
}

export async function setStartupPublished(
  startupId: string,
  isPublished: boolean
): Promise<ActionResult<{ startupId: string; isPublished: boolean }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("startups")
    .update({ is_published: isPublished, updated_at: new Date().toISOString() })
    .eq("id", startupId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/startups");
  revalidatePath("/startups");
  return { data: { startupId, isPublished }, error: null };
}

export async function setJobStatus(
  jobId: string,
  status: "draft" | "open" | "closed"
): Promise<ActionResult<{ jobId: string; status: "draft" | "open" | "closed" }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("jobs")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", jobId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/jobs");
  revalidatePath("/jobs");
  return { data: { jobId, status }, error: null };
}

export async function setUserRole(
  profileId: string,
  role: "founder" | "investor" | "candidate"
): Promise<ActionResult<{ profileId: string; role: "founder" | "investor" | "candidate" }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("profiles")
    .update({ role, updated_at: new Date().toISOString() })
    .eq("id", profileId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/founders");
  revalidatePath("/founders");
  return { data: { profileId, role }, error: null };
}

export async function setUserOpenToConnect(
  profileId: string,
  openToConnect: boolean
): Promise<ActionResult<{ profileId: string; openToConnect: boolean }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("profiles")
    .update({ open_to_connect: openToConnect, updated_at: new Date().toISOString() })
    .eq("id", profileId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/founders");
  revalidatePath("/founders");
  return { data: { profileId, openToConnect }, error: null };
}

export async function setUserBillingTier(
  profileId: string,
  billingTier: "builder" | "founder" | "recruiter"
): Promise<ActionResult<{ profileId: string; billingTier: "builder" | "founder" | "recruiter" }>> {
  const { supabase, error } = await assertAdmin();
  if (error) return { data: null, error };

  const { error: updateError } = await (supabase as any)
    .from("profiles")
    .update({ billing_tier: billingTier, updated_at: new Date().toISOString() })
    .eq("id", profileId);

  if (updateError) return { data: null, error: updateError.message };

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/founders");
  revalidatePath("/founders");
  return { data: { profileId, billingTier }, error: null };
}

