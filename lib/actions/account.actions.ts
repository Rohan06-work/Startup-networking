"use server";

import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export async function deleteMyAccount(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };
  if (formData.get("confirmation") !== "DELETE") {
    return { error: "Type DELETE to confirm account deletion" };
  }

  const limit = await checkRateLimit(`account-delete:${user.id}`, 3, 86_400);
  if (!limit.success) return { error: limit.error };

  const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
  if (signOutError) return { error: "Unable to revoke active sessions" };

  const admin = await createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("Account deletion failed", {
      code: error.code,
      userId: user.id,
    });
    return { error: "Unable to delete account" };
  }

  redirect("/");
}
