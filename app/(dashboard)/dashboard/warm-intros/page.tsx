import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { WarmIntroForm } from "./warm-intro-form";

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
    .select("*, connector:profiles!warm_intros_connector_id_fkey(full_name, username), target:profiles!warm_intros_target_profile_id_fkey(full_name, username)")
    .eq("requester_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-3xl font-bold">Warm Intros</h1>
      <p className="mt-2 text-sm text-muted-foreground">Ask trusted connectors to introduce you to the right founders.</p>

      <WarmIntroForm founders={(founders || []) as any[]} />

      <div className="mt-6 space-y-3">
        {(intros || []).map((intro: any) => (
          <div key={intro.id} className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">{intro.status} • {new Date(intro.created_at).toLocaleDateString()}</p>
            <p className="mt-1 text-sm">Connector: <strong>{intro.connector?.full_name || intro.connector?.username}</strong> → Target: <strong>{intro.target?.full_name || intro.target?.username}</strong></p>
            <p className="mt-2 text-sm text-muted-foreground">{intro.message}</p>
          </div>
        ))}
        {(intros || []).length === 0 && (
          <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No intro requests yet. Ask for your first warm intro and build trust-based networking.
          </div>
        )}
      </div>
    </div>
  );
}
