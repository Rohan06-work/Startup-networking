import Link from "next/link";
import { Check, UserPlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { respondToConnection } from "@/lib/actions/profile.actions";

interface ConnectionRequestsProps {
  profileId: string;
}

export async function ConnectionRequests({ profileId }: ConnectionRequestsProps) {
  const supabase = await createClient();

  const { data: requests } = await supabase
    .from("connections")
    .select(
      "id, created_at, requester:profiles!connections_requester_id_fkey(id, username, full_name, avatar_url)"
    )
    .eq("addressee_id", profileId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(8);

  const pending = (requests ?? []) as Array<{
    id: string;
    created_at: string;
    requester: {
      id: string;
      username: string;
      full_name: string | null;
      avatar_url: string | null;
    } | null;
  }>;

  if (!pending.length) {
    return (
      <section className="rounded-2xl border border-border/70 bg-card p-6 text-left">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted text-foreground">
            <UserPlus className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Connection requests</h2>
            <p className="text-xs text-muted-foreground">No pending invitations right now.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-6 text-left">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted text-foreground">
            <UserPlus className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Connection requests</h2>
            <p className="text-xs text-muted-foreground">Approve or decline inbound networking invites.</p>
          </div>
        </div>
        <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
          {pending.length} pending
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {pending.map((item) => {
          const person = item.requester;
          if (!person) return null;

          return (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-border/80 bg-background/65 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-brand-500/15 text-sm font-semibold text-brand-300">
                  {person.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={person.avatar_url}
                      alt={person.full_name || person.username}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (person.full_name?.[0] || person.username[0]).toUpperCase()
                  )}
                </div>
                <div>
                  <Link
                    href={`/dashboard/founders/${person.username}`}
                    className="text-sm font-semibold text-foreground hover:underline"
                  >
                    {person.full_name || `@${person.username}`}
                  </Link>
                  <p className="text-xs text-muted-foreground">@{person.username}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <form
                  action={async () => {
                    "use server";
                    await respondToConnection(item.id, true);
                  }}
                >
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await respondToConnection(item.id, false);
                  }}
                >
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                    Decline
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
