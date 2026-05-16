import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Network } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { ConnectionClusterMap } from "@/components/network/ConnectionClusterMap";

export const metadata: Metadata = { title: "Network Map" };

export default async function NetworkMapPage() {
  const profile = await getCurrentUser();
  if (!profile) return null;
  const supabase = await createClient();

  const { data: acceptedConnections } = await supabase
    .from("connections")
    .select("requester_id, addressee_id")
    .eq("status", "accepted")
    .or(`requester_id.eq.${profile.id},addressee_id.eq.${profile.id}`);

  const connectedFounderIds = new Set<string>();
  for (const row of acceptedConnections ?? []) {
    const requester = (row as any).requester_id as string;
    const addressee = (row as any).addressee_id as string;
    connectedFounderIds.add(requester === profile.id ? addressee : requester);
  }

  const founderIds = [profile.id, ...connectedFounderIds];

  const [{ data: founders }, { data: startups }, { data: followedStartups }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, full_name")
      .in("id", founderIds),
    supabase
      .from("startups")
      .select("id, name, owner_id, stage")
      .in("owner_id", founderIds)
      .eq("is_published", true)
      .limit(80),
    supabase
      .from("follows")
      .select("following_startup_id, startup:startups(id, name, owner_id, stage)")
      .eq("follower_id", profile.id)
      .not("following_startup_id", "is", null)
      .limit(40),
  ]);

  const founderById = new Map(
    (founders ?? []).map((f: any) => [
      f.id,
      {
        id: f.id as string,
        username: f.username as string,
        name: (f.full_name as string | null) || (f.username as string),
      },
    ])
  );

  const startupMap = new Map<string, { id: string; name: string; ownerId: string; stage: string | null }>();
  for (const startup of startups ?? []) {
    startupMap.set((startup as any).id, {
      id: (startup as any).id,
      name: (startup as any).name,
      ownerId: (startup as any).owner_id,
      stage: (startup as any).stage ?? null,
    });
  }
  for (const followRow of followedStartups ?? []) {
    const startup = (followRow as any).startup;
    if (!startup?.id) continue;
    startupMap.set(startup.id, {
      id: startup.id,
      name: startup.name,
      ownerId: startup.owner_id,
      stage: startup.stage ?? null,
    });
  }

  const founderNodes = [...connectedFounderIds]
    .slice(0, 18)
    .map((id) => founderById.get(id))
    .filter(Boolean)
    .map((founder) => ({
      id: `founder:${founder!.id}`,
      label: founder!.name,
      subtitle: `@${founder!.username}`,
      href: `/dashboard/founders/${founder!.username}`,
      type: "founder" as const,
    }));

  const startupNodes = [...startupMap.values()].slice(0, 28).map((startup) => ({
    id: `startup:${startup.id}`,
    label: startup.name,
    subtitle: startup.stage ? `${startup.stage} stage` : "Startup",
    href: `/dashboard/startups/${startup.id}`,
    type: "startup" as const,
  }));

  const nodes = [
    {
      id: `me:${profile.id}`,
      label: profile.full_name || profile.username,
      subtitle: `@${profile.username}`,
      href: `/dashboard/founders/${profile.username}`,
      type: "me" as const,
    },
    ...founderNodes,
    ...startupNodes,
  ];

  const edges: Array<{ from: string; to: string }> = [];
  for (const founderNode of founderNodes) {
    edges.push({ from: `me:${profile.id}`, to: founderNode.id });
  }
  for (const startupNode of startupNodes) {
    const startupId = startupNode.id.replace("startup:", "");
    const startup = startupMap.get(startupId);
    if (!startup) continue;

    const ownerIsMe = startup.ownerId === profile.id;
    const ownerFounderNodeId = `founder:${startup.ownerId}`;
    if (ownerIsMe || founderNodes.some((node) => node.id === ownerFounderNodeId)) {
      edges.push({
        from: ownerIsMe ? `me:${profile.id}` : ownerFounderNodeId,
        to: startupNode.id,
      });
    } else {
      edges.push({ from: `me:${profile.id}`, to: startupNode.id });
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <header className="mb-8 flex flex-col gap-5 border-b border-border/70 pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="neo-pill mb-4 inline-flex items-center gap-2 border-brand-500/25 bg-brand-500/10 text-brand-300">
            Network Intelligence
          </p>
          <h1 className="text-gradient flex items-center gap-2 text-3xl font-bold tracking-tight sm:text-4xl">
            <Network className="h-7 w-7 text-brand-300" />
            Connection Cluster Map
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Visualize exactly who and what you are connected to.
          </p>
        </div>
        <Link
          href="/dashboard/founders"
          className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card/70 px-4 py-2.5 text-sm font-semibold hover:bg-card/95"
        >
          Discover More Founders <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <ConnectionClusterMap
        meLabel={`${profile.full_name || profile.username}'s ecosystem`}
        foundersCount={connectedFounderIds.size}
        startupsCount={startupMap.size}
        connectionsCount={acceptedConnections?.length ?? 0}
        nodes={nodes}
        edges={edges}
      />
    </div>
  );
}
