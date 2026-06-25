import type { Metadata } from "next";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CreateEventForm } from "@/components/events/CreateEventForm";
import { EventActions } from "@/components/events/EventActions";

export const metadata: Metadata = {
  title: "Events | StartupSync",
  description: "Curated founder roundtables, matching weeks, and workshops.",
};

export default async function EventsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: events } = await (supabase as any)
    .from("events")
    .select("id, title, description, event_type, format, location, capacity, starts_at, ends_at, organizer:profiles(full_name, username), rsvps:event_rsvps(profile_id, status)")
    .eq("status", "published")
    .gte("ends_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(50);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <p className="text-xs font-black uppercase tracking-widest text-blue-600">Curated community</p>
        <h1 className="mt-2 font-display text-3xl font-black text-foreground">Events & pilot programs</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Join focused roundtables, co-founder matching weeks, workshops, and office hours.
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <section className="space-y-4">
          {(events || []).map((event: any) => {
            const rsvps = event.rsvps || [];
            const going = rsvps.filter((rsvp: any) => rsvp.status === "going").length;
            const ownRsvp = rsvps.find((rsvp: any) => rsvp.profile_id === user?.id);
            const organizer = Array.isArray(event.organizer) ? event.organizer[0] : event.organizer;
            return (
              <article key={event.id} className="rounded-3xl border border-border/80 bg-card/85 p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-wider text-blue-600">
                      <span>{event.event_type.replace("_", " ")}</span>
                      <span>·</span>
                      <span>{event.format.replace("_", " ")}</span>
                    </div>
                    <h2 className="mt-2 font-display text-xl font-black text-foreground">{event.title}</h2>
                    <p className="mt-2 text-sm text-muted-foreground">{event.description}</p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold text-muted-foreground">
                      <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {new Date(event.starts_at).toLocaleString()}</span>
                      {event.location && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {event.location}</span>}
                      <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {going}{event.capacity ? ` / ${event.capacity}` : ""}</span>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">Hosted by {organizer?.full_name || organizer?.username || "StartupSync member"}</p>
                  </div>
                  <EventActions eventId={event.id} initialStatus={ownRsvp?.status} />
                </div>
              </article>
            );
          })}
          {(events || []).length === 0 && (
            <div className="rounded-3xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
              No upcoming events yet. Host the first focused session.
            </div>
          )}
        </section>
        <CreateEventForm />
      </div>
    </div>
  );
}
