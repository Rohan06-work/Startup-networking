"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { saveProfileContactMethods } from "@/lib/profile/contact-methods";

const preferencesSchema = z.object({
  text_scale: z.enum(["sm", "md", "lg"]),
  locale: z.enum(["en"]),
  reduced_motion: z.boolean(),
  profile_visibility: z.enum(["public", "members", "private"]),
  job_interest_visibility: z.enum([
    "public",
    "members",
    "connections",
    "private",
  ]),
  show_email: z.boolean(),
  show_linkedin: z.boolean(),
  show_twitter: z.boolean(),
  show_github: z.boolean(),
  show_website: z.boolean(),
  leaderboard_opt_in: z.boolean(),
  messages: z.boolean(),
  connections: z.boolean(),
  jobs: z.boolean(),
  events: z.boolean(),
  matches: z.boolean(),
  product_updates: z.boolean(),
});

function checkbox(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

export async function updateLaunchPreferences(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };

  const parsed = preferencesSchema.safeParse({
    text_scale: formData.get("text_scale"),
    locale: formData.get("locale"),
    reduced_motion: checkbox(formData, "reduced_motion"),
    profile_visibility: formData.get("profile_visibility"),
    job_interest_visibility: formData.get("job_interest_visibility"),
    show_email: checkbox(formData, "show_email"),
    show_linkedin: checkbox(formData, "show_linkedin"),
    show_twitter: checkbox(formData, "show_twitter"),
    show_github: checkbox(formData, "show_github"),
    show_website: checkbox(formData, "show_website"),
    leaderboard_opt_in: checkbox(formData, "leaderboard_opt_in"),
    messages: checkbox(formData, "messages"),
    connections: checkbox(formData, "connections"),
    jobs: checkbox(formData, "jobs"),
    events: checkbox(formData, "events"),
    matches: checkbox(formData, "matches"),
    product_updates: checkbox(formData, "product_updates"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const value = parsed.data;
  const client = supabase as any;
  const results = await Promise.all([
    client.from("user_preferences").upsert({
      profile_id: user.id,
      text_scale: value.text_scale,
      locale: value.locale,
      reduced_motion: value.reduced_motion,
      updated_at: new Date().toISOString(),
    }),
    client.from("privacy_settings").upsert({
      profile_id: user.id,
      job_interest_visibility: value.job_interest_visibility,
      show_email: value.show_email,
      show_linkedin: value.show_linkedin,
      show_twitter: value.show_twitter,
      show_github: value.show_github,
      show_website: value.show_website,
      updated_at: new Date().toISOString(),
    }),
    client.from("notification_preferences").upsert({
      profile_id: user.id,
      messages: value.messages,
      connections: value.connections,
      jobs: value.jobs,
      events: value.events,
      matches: value.matches,
      product_updates: value.product_updates,
      updated_at: new Date().toISOString(),
    }),
    client
      .from("profiles")
      .update({
        profile_visibility: value.profile_visibility,
        leaderboard_opt_in: value.leaderboard_opt_in,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id),
  ]);

  const failure = results.find((result) => result.error);
  if (failure?.error) {
    console.error("Failed to update launch preferences", {
      code: failure.error.code,
      userId: user.id,
    });
    return { error: "Unable to save preferences" };
  }

  await saveProfileContactMethods(client, user.id, {
    email: user.email || null,
  });
  const visibilityUpdates = [
    ["email", value.show_email],
    ["linkedin", value.show_linkedin],
    ["twitter", value.show_twitter],
    ["github", value.show_github],
    ["website", value.show_website],
  ] as const;
  await Promise.all(
    visibilityUpdates.map(([method, visible]) =>
      client
        .from("profile_contact_methods")
        .update({ visibility: visible ? "public" : "private" })
        .eq("profile_id", user.id)
        .eq("method", method),
    ),
  );

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard", "layout");
  return { success: true };
}
