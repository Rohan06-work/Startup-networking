import Link from "next/link";
import { CalendarDays, ArrowRight, Video, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default async function EventsPage() {
  const supabase = await createClient();
  const { data: events } = await (supabase as any)
    .from("events")
    .select("id, title, description, event_type, starts_at, location, is_virtual, capacity")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(12);

  const upcomingEvents = (events ?? []) as Array<{
    id: string;
    title: string;
    description: string | null;
    event_type: string | null;
    starts_at: string;
    location: string | null;
    is_virtual: boolean | null;
    capacity: number | null;
  }>;

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950 text-slate-900 dark:text-white">
      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-950/40 px-4 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 mb-6 shadow-sm">
              <CalendarDays className="h-4 w-4" />
              <span>COMMUNITY SESSIONS &amp; EVENTS</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Connect, Learn &amp; <span className="text-blue-600 dark:text-blue-400">Ship Faster</span>
            </h1>

            <p className="mt-5 text-lg text-slate-600 dark:text-zinc-400 font-medium leading-relaxed">
              Live founder office hours, product teardowns, and community sessions hosted by registered StartupSync members.
            </p>
          </div>

          <section className="mb-16">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Upcoming Events
                </h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium mt-1">
                  Showing only confirmed events stored in the platform calendar.
                </p>
              </div>
              <Button asChild className="rounded-full font-bold text-xs">
                <Link href="/dashboard/events">
                  Open Events Hub <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Link>
              </Button>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/30 p-12 text-center space-y-4">
                <CalendarDays className="h-10 w-10 text-blue-500 mx-auto" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  No upcoming events scheduled yet
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
                  When verified hosts schedule live sessions or demo days, they will appear here with real RSVP capacity.
                </p>
                <Button asChild variant="outline" className="rounded-full font-bold text-xs">
                  <Link href="/dashboard/events">Check Dashboard Events</Link>
                </Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {upcomingEvents.map((event) => {
                  const startDate = new Date(event.starts_at);
                  return (
                    <div
                      key={event.id}
                      className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-7 shadow-sm hover:shadow-xl hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
                            {event.is_virtual ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                            {event.event_type || (event.is_virtual ? "Virtual" : "In Person")}
                          </span>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400">
                            <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                            {startDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </div>
                        </div>

                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                          {event.title}
                        </h3>

                        {event.location && (
                          <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-3">
                            {event.location}
                          </p>
                        )}

                        <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mb-6 font-medium">
                          {event.description || "Community session for registered StartupSync builders and founders."}
                        </p>
                      </div>

                      <div className="pt-5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-4">
                        <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                          {event.capacity ? `Capacity: ${event.capacity}` : "Open RSVP"}
                        </span>
                        <Button asChild className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 h-9 shadow-md shadow-blue-500/20">
                          <Link href="/dashboard/events">
                            RSVP
                            <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
