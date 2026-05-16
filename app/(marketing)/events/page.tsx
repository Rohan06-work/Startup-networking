import Link from "next/link";
import { CalendarDays, ArrowRight } from "lucide-react";

const events = [
  { title: "Founder Office Hours", date: "Every Tuesday", href: "/founders" },
  { title: "Hiring Sprint AMA", date: "Every Thursday", href: "/jobs" },
  { title: "Launch Friday Demo Day", date: "Every Friday", href: "/startups" },
];

export default function EventsPage() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-28 text-left">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-8 md:p-12">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-400">
          <CalendarDays className="h-4 w-4" /> Events
        </div>
        <h1 className="text-4xl font-bold text-white">StartupSync Events</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Weekly founder-focused events to connect talent, founders, and teams.
        </p>
        <div className="mt-8 space-y-4">
          {events.map((event) => (
            <Link
              key={event.title}
              href={event.href}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4 text-white transition-colors hover:bg-white/[0.05]"
            >
              <div>
                <p className="font-semibold">{event.title}</p>
                <p className="text-sm text-muted-foreground">{event.date}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-brand-400" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
