"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_year: string;
  end_year?: string;
  grade?: string;
  activities?: string;
  description?: string;
}

export async function updateEducationHistoryAction(educationList: EducationEntry[]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("profiles")
    .update({ education_history: educationList as any } as any)
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/founders");
  revalidatePath("/dashboard/settings");
  return { success: true, data: educationList };
}

export async function getEducationHistoryAction(userId: string) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("education_history")
    .eq("id", userId)
    .maybeSingle();

  const history = (profile as any)?.education_history;
  if (Array.isArray(history)) {
    return { data: history as EducationEntry[] };
  }

  return { data: [] as EducationEntry[] };
}
