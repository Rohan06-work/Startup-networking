import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { WarmIntroForm } from "./warm-intro-form";
import { BountyBoard } from "@/components/bounties/BountyBoard";
import { Handshake } from "lucide-react";

export default async function WarmIntrosPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: founders } = await supabase
    .from("profiles")
    .select("id, username, full_name")
    .neq("id", user.id)
    .eq("open_to_connect", true)
    .limit(50);

  const { data: intros } = await supabase
    .from("warm_intros")
    .select("*, requester:profiles!warm_intros_requester_id_fkey(full_name, username, avatar_url), connector:profiles!warm_intros_connector_id_fkey(full_name, username, avatar_url), target:profiles!warm_intros_target_profile_id_fkey(full_name, username, avatar_url)")
    .or(`requester_id.eq.${user.id},connector_id.eq.${user.id},target_profile_id.eq.${user.id}`)
    .order("created_at", { ascending: false })
    .limit(50);

  const { data: rawBounties } = await (supabase as any)
    .from("warm_intro_bounties")
    .select(`
      *,
      startup:startups(
        id,
        name,
        logo_url,
        stage,
        owner:profiles(id, username, full_name, avatar_url)
      ),
      job:jobs(id, title)
    `)
    .order("created_at", { ascending: false });

  const formattedBounties = (rawBounties || []).map((b: any) => ({
    id: b.id,
    description: b.description,
    bounty_amount: b.reward_amount,
    target_role: b.job?.title || "Strategic Connection",
    target_company: b.startup?.name || "Our Venture",
    requester: b.startup?.owner ? {
      id: b.startup.owner.id,
      avatar_url: b.startup.owner.avatar_url,
      full_name: b.startup.owner.full_name,
      username: b.startup.owner.username,
    } : null,
    startup_id: b.startup_id,
    job_id: b.job_id,
  }));

  const { data: myStartups } = await supabase
    .from("startups")
    .select("id, name, stage, jobs(id, title)")
    .eq("owner_id", user.id);

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      <div className="mb-10 rounded-3xl border border-white/50 bg-white/40 p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-zinc-800/50 dark:bg-zinc-900/40 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-indigo-500/5 to-transparent dark:from-indigo-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-indigo-700 dark:text-indigo-400">
              <Handshake className="h-3.5 w-3.5 text-indigo-500" />
              Trusted Network
            </span>
            <h1 className="font-display font-black text-slate-900 dark:text-white text-3xl tracking-tight sm:text-4xl">
              Warm Intro Marketplace
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold max-w-xl leading-relaxed">
              Leverage the network graph. Ask trusted connectors for introductions, or fulfill bounties by brokering high-leverage connections for other founders.
            </p>
          </div>
        </div>
      </div>

      <BountyBoard 
        founders={(founders || []) as any[]} 
        intros={intros || []} 
        bounties={formattedBounties}
        currentUserId={user.id}
        myStartups={(myStartups || []) as any[]}
      />
    </div>
  );
}
