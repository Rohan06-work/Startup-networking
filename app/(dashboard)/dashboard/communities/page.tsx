import { getCircles } from "@/lib/queries/growth.queries";
import { createClient } from "@/lib/supabase/server";
import { CirclesClient } from "@/components/community/CirclesClient";
import { redirect } from "next/navigation";

export default async function CommunitiesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const circles = await getCircles();

  // Get current user's joined circles
  const { data: memberships } = await (supabase as any)
    .from("circle_members")
    .select("circle_id")
    .eq("profile_id", user.id);

  const joinedCircleIds = memberships?.map((m: any) => m.circle_id) || [];

  // Fetch detailed user profile details for matchmaking
  const { data: profile } = await supabase
    .from("profiles")
    .select(`
      id,
      bio,
      location,
      startups:startup_members!profile_id(
        startup:startups(id, name, stage)
      )
    `)
    .eq("id", user.id)
    .single();

  // Fetch user's registered tags
  const { data: userTagsData } = await supabase
    .from("profile_tags")
    .select("tags(id, name, slug)")
    .eq("profile_id", user.id);

  const userTags = userTagsData
    ? userTagsData.map((pt: any) => pt.tags?.name).filter(Boolean)
    : [];

  const userStages = (profile as any)?.startups
    ?.map((sm: any) => sm.startup?.stage)
    .filter(Boolean) || [];

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <CirclesClient 
        circles={circles} 
        joinedCircleIds={joinedCircleIds} 
        userId={user.id} 
        userProfile={{
          bio: (profile as any)?.bio || "",
          location: (profile as any)?.location || "",
          tags: userTags,
          stages: userStages
        }}
      />
    </div>
  );
}
