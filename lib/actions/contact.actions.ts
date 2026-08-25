"use server";

import { revalidatePath } from "next/cache";
import { contactMessageStatusSchema } from "@/lib/contact";
import { createAdminClient, createClient } from "@/lib/supabase/server";

function normalizeEmail(value: string) {
  const normalized = value.trim().toLowerCase();
  const [local, domain] = normalized.split("@");
  if (!local || !domain) return normalized;
  return domain === "gmail.com" || domain === "googlemail.com"
    ? `${local.split("+")[0].replace(/\./g, "")}@gmail.com`
    : normalized;
}

export async function updateContactMessageStatus(messageId: string, status: string) {
  const parsedStatus = contactMessageStatusSchema.safeParse(status);
  if (!parsedStatus.success) return { error: "Invalid message status" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map(normalizeEmail).filter(Boolean);
  if (!user || !adminEmails.includes(normalizeEmail(user.email || ""))) {
    return { error: "Admin access required" };
  }

  const admin = (await createAdminClient()) as any;
  const { error } = await admin.from("contact_messages").update({
    status: parsedStatus.data,
    read_at: parsedStatus.data === "new" ? null : new Date().toISOString(),
  }).eq("id", messageId);
  if (error) {
    console.error("Contact message status update failed", { code: error.code });
    return { error: "Unable to update this message" };
  }

  revalidatePath("/dashboard/admin");
  return { success: true };
}
