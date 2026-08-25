import Link from "next/link";
import { CalendarDays, ArrowRight, Video, MapPin, Clock, Users } from "lucide-react";

const upcomingEvents = [
  { 
    title: "Founder Office Hours", 
    date: "Every Tuesday", 
    time: "10:00 AM PT",
    type: "Virtual",
    desc: "Bring your product, pitch, or growth problem. Our team and guest founders will help you unblock it.",
    speaker: "Sarah Chen (Partner, YC)",
    href: "/founders",
    icon: Video
  },
  { 
    title: "Hiring Sprint AMA", 
    date: "Every Thursday", 
    time: "2:00 PM PT",
    type: "Virtual",
    desc: "Live Q&A on how to close top engineering talent, structure equity, and build your initial core team.",
    speaker: "Marcus Doe (VP Talent, Stripe)",
    href: "/jobs",
    icon: Video
  },
  { 
    title: "Launch Friday Demo Day", 
    date: "Every Friday", 
    time: "4:00 PM PT",
    type: "Virtual",
    desc: "Watch 5 founders pitch their newly launched products to a panel of friendly early-stage investors.",
    speaker: "Multiple Founders",
    href: "/startups",
    icon: Video
  },
  { 
    title: "Startup Pitch Night", 
    date: "First Wednesday", 
    time: "6:00 PM PT",
    type: "In-Person",
    desc: "Join us in San Francisco for pizza, drinks, and networking followed by rapid-fire lightning talks.",
    speaker: "Alex Rivera (CEO, ScaleAI)",
    href: "/events",
    icon: MapPin
  }
];

const speakers = [
  { name: "Sarah Chen", role: "Partner at YC", topic: "Product Market Fit" },
  { name: "Marcus Doe", role: "VP Talent at Stripe", topic: "Scaling Engineering" },
  { name: "Alex Rivera", role: "CEO at ScaleAI", topic: "AI Infrastructure" }
];

export default function EventsPage() {
  return (
    <div className="page-shell relative flex min-h-screen flex-col bg-background overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[10%] left-[20%] h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[130px] animate-pulse-glow" />
        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
      </div>

      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-20">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
              <CalendarDays className="h-4 w-4" /> Events
            </div>
            <h1 className="font-display text-gradient text-5xl md:text-7xl font-black tracking-tight mb-6">
              Connect, Learn, Build
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Weekly founder-focused events, AMAs, and demo days to help you build your network and product faster.
            </p>
          </div>

          <section className="mb-24">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-3xl font-black">Upcoming Events</h2>
              <div className="text-sm font-semibold text-amber-600 dark:text-amber-400">View Calendar →</div>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {upcomingEvents.map((event) => (
                <div key={event.title} className="saas-card p-6 flex flex-col h-full border-border/50">
                  <div className="flex items-start justify-between mb-4">
                    <div className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                      <event.icon className="h-3.5 w-3.5" /> {event.type}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <Clock className="h-3.5 w-3.5 text-amber-500" /> {event.time}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-1">{event.title}</h3>
                  <p className="text-sm font-medium text-amber-600 dark:text-amber-400 mb-3">{event.date}</p>
                  <p className="text-sm text-muted-foreground mb-6 flex-1 leading-relaxed">{event.desc}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                        {event.speaker.charAt(0)}
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">{event.speaker}</span>
                    </div>
                    <Link href={event.href} className="text-xs font-bold text-foreground hover:text-amber-500 transition-colors">
                      RSVP →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid md:grid-cols-3 gap-8 mb-24">
            <div className="md:col-span-1">
              <h2 className="font-display text-2xl font-black mb-4">Featured Speakers</h2>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                Learn directly from operators and founders who have scaled products to millions of users.
              </p>
            </div>
            <div className="md:col-span-2 grid sm:grid-cols-2 gap-4">
              {speakers.map((s) => (
                <div key={s.name} className="flex items-center gap-4 rounded-xl border border-border/40 bg-muted/20 p-4">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-violet-600 shadow-inner" />
                  <div>
                    <h4 className="font-bold text-sm">{s.name}</h4>
                    <p className="text-xs text-muted-foreground">{s.role}</p>
                    <p className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 mt-1 font-bold">{s.topic}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[2.5rem] bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 p-12 text-center backdrop-blur-md">
            <h2 className="font-display text-3xl font-black mb-4">Never Miss an Event</h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
              Join the weekly newsletter to get notified about upcoming office hours, demo days, and exclusive in-person events.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
              <input type="email" placeholder="founders@startup.com" className="h-12 rounded-xl border border-border bg-background px-4 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-amber-500/50" />
              <button className="h-12 rounded-xl bg-amber-600 px-6 font-bold text-white transition-all hover:bg-amber-700 hover:shadow-lg hover:shadow-amber-500/20">
                Subscribe
              </button>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
