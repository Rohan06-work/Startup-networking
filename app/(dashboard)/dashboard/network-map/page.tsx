import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Map as MapIcon, Network, Sparkles, Users, List } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { ConnectionClusterMap } from "@/components/network/ConnectionClusterMap";
import { cleanImageSrc } from "@/lib/utils/helpers";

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
      .select("id, username, full_name, avatar_url, role, location")
      .in("id", founderIds),
    supabase
      .from("startups")
      .select("id, name, owner_id, stage, logo_url")
      .in("owner_id", founderIds)
      .eq("is_published", true)
      .limit(80),
    supabase
      .from("follows")
      .select("following_startup_id, startup:startups(id, name, owner_id, stage, logo_url)")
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
        avatarUrl: f.avatar_url ? cleanImageSrc(f.avatar_url) : null,
        role: (f.role as string | null) ?? "founder",
        location: (f.location as string | null) ?? null,
      },
    ])
  );

  const startupMap = new Map<
    string,
    { id: string; name: string; ownerId: string; stage: string | null; logoUrl: string | null }
  >();
  for (const startup of startups ?? []) {
    startupMap.set((startup as any).id, {
      id: (startup as any).id,
      name: (startup as any).name,
      ownerId: (startup as any).owner_id,
      stage: (startup as any).stage ?? null,
      logoUrl: (startup as any).logo_url ? cleanImageSrc((startup as any).logo_url) : null,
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
      logoUrl: startup.logo_url ? cleanImageSrc(startup.logo_url) : null,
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
      meta: [founder!.role, founder!.location].filter(Boolean).join(" · "),
      avatarUrl: founder!.avatarUrl,
      href: `/dashboard/founders/${founder!.username}`,
      type: "founder" as const,
    }));

  const startupNodes = [...startupMap.values()].slice(0, 28).map((startup) => ({
    id: `startup:${startup.id}`,
    label: startup.name,
    subtitle: startup.stage ? `${startup.stage} stage` : "Startup",
    meta: startup.ownerId === profile.id ? "Owned by you" : "Connected startup",
    avatarUrl: startup.logoUrl,
    href: `/dashboard/startups/${startup.id}`,
    type: "startup" as const,
  }));

  const nodes = [
    {
      id: `me:${profile.id}`,
      label: profile.full_name || profile.username,
      subtitle: `@${profile.username}`,
      meta: "Your network center",
      avatarUrl: profile.avatar_url ? cleanImageSrc(profile.avatar_url) : null,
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
      <header className="mb-8 overflow-hidden rounded-[1.75rem] border border-border/80 bg-card/85 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)] backdrop-blur-xl">
        <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(37,99,235,0.08),transparent_34%),linear-gradient(55deg,rgba(16,185,129,0.08),transparent_38%)]" />
          <div className="relative flex flex-col justify-between h-full">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3 py-1 text-xs font-bold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/45 dark:text-blue-300">
                <Sparkles className="h-3.5 w-3.5" />
                Network Intelligence
              </p>
              <h1 className="text-gradient flex items-center gap-3 text-3xl font-black tracking-tight sm:text-4xl">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300">
                  <MapIcon className="h-5 w-5" />
                </span>
                Network Map
              </h1>
              <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">
                Explore founders, startups, and relationship paths around your current ecosystem.
              </p>
            </div>

            {/* View Toggle */}
            <div className="mt-6 flex items-center gap-1 p-1 bg-slate-100/85 dark:bg-zinc-950/85 border border-slate-200/50 dark:border-zinc-800/80 rounded-xl self-start shrink-0 shadow-sm backdrop-blur-md">
              <Link
                href="/dashboard/connections"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200 hover:bg-slate-100/50 dark:hover:bg-zinc-900/50 transition-all"
              >
                <List className="h-3.5 w-3.5" />
                <span>List View</span>
              </Link>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 border border-slate-200/10 dark:border-zinc-800/10 shadow-sm cursor-default">
                <MapIcon className="h-3.5 w-3.5" />
                <span>Ecosystem Map</span>
              </span>
            </div>
          </div>
          <div className="relative grid grid-cols-3 gap-2 sm:min-w-[360px]">
            <div className="rounded-2xl border border-border/70 bg-white/70 px-3 py-3 text-center dark:bg-card/55">
              <Users className="mx-auto mb-1 h-4 w-4 text-emerald-600" />
              <p className="text-lg font-black">{connectedFounderIds.size}</p>
              <p className="text-[11px] font-semibold text-muted-foreground">Founders</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-white/70 px-3 py-3 text-center dark:bg-card/55">
              <Network className="mx-auto mb-1 h-4 w-4 text-blue-600" />
              <p className="text-lg font-black">{startupMap.size}</p>
              <p className="text-[11px] font-semibold text-muted-foreground">Startups</p>
            </div>
            <Link
              href="/dashboard/founders"
              className="group flex flex-col items-center justify-center rounded-2xl border border-blue-200 bg-blue-50/80 px-3 py-3 text-center text-blue-700 transition-all hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/35 dark:text-blue-300"
            >
              <ArrowRight className="mb-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              <span className="text-xs font-black">Discover</span>
              <span className="text-[10px] font-semibold opacity-75">More</span>
            </Link>
          </div>
        </div>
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
