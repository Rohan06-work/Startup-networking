import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: { code: "unauthorized", message: "Authentication required" } },
      { status: 401 },
    );
  }

  const [
    profile,
    contactMethods,
    startups,
    posts,
    applications,
    connections,
    messages,
    preferences,
    privacy,
    notifications,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    (supabase as any)
      .from("profile_contact_methods")
      .select("method, value, visibility, updated_at")
      .eq("profile_id", user.id),
    supabase.from("startups").select("*").eq("owner_id", user.id),
    supabase.from("posts").select("*").eq("author_id", user.id),
    supabase.from("applications").select("*").eq("applicant_id", user.id),
    supabase
      .from("connections")
      .select("*")
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`),
    supabase.from("messages").select("*").eq("sender_id", user.id),
    (supabase as any).from("user_preferences").select("*").eq("profile_id", user.id),
    (supabase as any).from("privacy_settings").select("*").eq("profile_id", user.id),
    supabase.from("notifications").select("*").eq("recipient_id", user.id),
  ]);

  const body = JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      account: {
        id: user.id,
        email: user.email,
        created_at: user.created_at,
      },
      profile: profile.data,
      contact_methods: contactMethods.data,
      startups: startups.data,
      posts: posts.data,
      applications: applications.data,
      connections: connections.data,
      sent_messages: messages.data,
      preferences: preferences.data,
      privacy_settings: privacy.data,
      notifications: notifications.data,
    },
    null,
    2,
  );

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="startupsync-export-${user.id}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
