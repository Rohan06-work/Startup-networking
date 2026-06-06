import { getCircleBySlug } from "@/lib/queries/growth.queries";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { CircleHubClient } from "./CircleHubClient";
import { redirect, notFound } from "next/navigation";

interface CirclePageProps {
  params: Promise<{ slug: string }>;
}

export default async function CircleDetailPage({ params }: CirclePageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 1. Fetch circle by slug
  const circle = await getCircleBySlug(slug) as any;
  if (!circle) {
    notFound();
  }

  // 2. Fetch membership record
  const { data: memberRecord } = await supabase
    .from("circle_members")
    .select("role")
    .eq("circle_id", circle.id)
    .eq("profile_id", user.id)
    .maybeSingle() as any;

  const isMember = !!memberRecord;
  const isOwner = circle.owner_id === user.id || memberRecord?.role === "owner";

  // 3. Fetch all circle members
  const { data: membersRaw } = await supabase
    .from("circle_members")
    .select(`
      role,
      profile:profiles(id, username, full_name, avatar_url, role)
    `)
    .eq("circle_id", circle.id);

  const members = (membersRaw as any[]) || [];

  // 4. Check/Provision Chat Channel
  const channelSlug = `circle-${circle.id}`;
  let { data: channel } = await supabase
    .from("channels")
    .select("*")
    .eq("slug", channelSlug)
    .maybeSingle() as any;

  if (!channel) {
    const adminClient = await createAdminClient();
    const { data: newChannel } = await (adminClient as any)
      .from("channels")
      .insert({
        name: `${circle.name} Chat`,
        slug: channelSlug,
        description: `Private chat room for the ${circle.name} circle members.`,
        category: "Circles",
        is_private: true
      })
      .select("*")
      .single();

    if (newChannel) {
      channel = newChannel;
    }
  }

  // 5. Ensure member/owner is registered in channel_members (RLS bypass)
  if (channel && (isMember || isOwner)) {
    const { data: hasMembership } = await supabase
      .from("channel_members")
      .select("channel_id")
      .eq("channel_id", channel.id)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (!hasMembership) {
      const adminClient = await createAdminClient();
      await (adminClient as any)
        .from("channel_members")
        .insert({
          channel_id: channel.id,
          profile_id: user.id,
          role: isOwner ? "admin" : "member"
        });
    }
  }

  // 6. Fetch user profile for chat component
  const { data: userProfile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <CircleHubClient
        circle={circle as any}
        isMember={isMember}
        isOwner={isOwner}
        members={members}
        channel={channel}
        userProfile={userProfile}
      />
    </div>
  );
}
