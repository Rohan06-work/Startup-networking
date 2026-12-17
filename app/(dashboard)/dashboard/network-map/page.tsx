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
    .map((founder: any) => ({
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
      <header className="relative mb-10 overflow-hidden rounded-[2rem] border border-white/20 bg-white/40 p-1 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-black/40">
        {/* Animated Background Layers */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[2rem]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-600/20 via-transparent to-transparent opacity-60 mix-blend-screen" />
          <div className="absolute -left-[20%] -top-[50%] h-[200%] w-[140%] animate-[spin_40s_linear_infinite] bg-[conic-gradient(from_0deg_at_50%_50%,rgba(59,130,246,0.05)_0deg,transparent_60deg,rgba(139,92,246,0.05)_120deg,transparent_180deg)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]" />
        </div>

        <div className="relative z-10 grid gap-8 rounded-[1.75rem] border border-white/40 bg-white/50 p-6 sm:p-8 xl:grid-cols-[1fr_auto] xl:items-end dark:border-white/5 dark:bg-black/20">
          <div className="relative flex h-full flex-col justify-between">
            <div>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200/50 bg-blue-100/50 px-3 py-1.5 text-[11px] font-black uppercase tracking-widest text-blue-700 backdrop-blur-md dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500"></span>
                </span>
                Network Command Center
              </p>
              <h1 className="text-gradient flex items-center gap-3 text-4xl font-black tracking-tight sm:text-5xl">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-200/50 bg-gradient-to-br from-blue-50 to-blue-100/50 text-blue-600 shadow-inner dark:border-blue-500/20 dark:from-blue-900/40 dark:to-blue-900/10 dark:text-blue-400">
                  <MapIcon className="h-6 w-6" />
                </span>
                Ecosystem Map
              </h1>
              <p className="mt-4 max-w-2xl text-base font-medium text-slate-600 sm:text-lg dark:text-zinc-400">
                Explore founders, startups, and relationship paths around your current ecosystem. Drag, zoom, and analyze compatibility.
              </p>
            </div>

            {/* View Toggle */}
            <div className="mt-8 flex items-center gap-1 self-start rounded-xl border border-slate-200/50 bg-slate-100/85 p-1 shadow-inner backdrop-blur-md shrink-0 dark:border-border/80 dark:bg-background/80">
              <Link
                href="/dashboard/connections"
                className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-slate-500 transition-all hover:bg-slate-200/50 hover:text-slate-800 dark:text-zinc-400 dark:hover:bg-card/80 dark:bg-card/50 dark:hover:text-zinc-200"
              >
                <List className="h-4 w-4" />
                <span>List View</span>
              </Link>
              <span className="flex cursor-default items-center gap-1.5 rounded-lg border border-slate-200/50 bg-white px-4 py-2 text-xs font-black text-blue-600 shadow-sm dark:border-border/50 dark:bg-zinc-900 dark:text-blue-400">
                <MapIcon className="h-4 w-4" />
                <span>Ecosystem Map</span>
              </span>
            </div>
          </div>
          
          <div className="relative z-10 grid grid-cols-3 gap-3 w-full xl:w-auto xl:min-w-[360px]">
            <div className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/60 p-4 text-center transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 dark:border-white/5 dark:bg-card/40">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <Users className="mx-auto mb-2 h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <p className="font-display text-2xl font-black text-slate-800 dark:text-zinc-100">{connectedFounderIds.size}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">Founders</p>
            </div>
            <div className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/60 p-4 text-center transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 dark:border-white/5 dark:bg-card/40">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <Network className="mx-auto mb-2 h-5 w-5 text-amber-600 dark:text-amber-400" />
              <p className="font-display text-2xl font-black text-slate-800 dark:text-zinc-100">{startupMap.size}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">Startups</p>
            </div>
            <Link
              href="/dashboard/founders"
              className="group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-blue-200/50 bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 text-center text-blue-700 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/20 dark:border-blue-500/20 dark:from-blue-900/40 dark:to-blue-900/10 dark:text-blue-300"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100 dark:from-blue-400/10" />
              <ArrowRight className="mb-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              <span className="text-sm font-black uppercase tracking-wider">Discover</span>
              <span className="text-[10px] font-bold opacity-75">Network</span>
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
