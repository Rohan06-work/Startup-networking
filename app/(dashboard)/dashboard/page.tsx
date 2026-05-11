import { getCurrentUser } from "@/lib/actions/auth.actions";
import { 
  Rocket, Briefcase, Users, MessageSquare, 
  TrendingUp, Star, ArrowUpRight, Plus,
  Search, Bell
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function DashboardPage() {
  const profile = await getCurrentUser();

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {profile?.full_name?.split(' ')[0] || 'Builder'}!</h1>
          <p className="text-muted-foreground mt-1">Here's what's happening in your startup network today.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/jobs/new">
            <Button variant="outline" className="rounded-xl px-6">Post a Job</Button>
          </Link>
          <Link href="/startups/new">
            <Button className="rounded-xl px-6 shadow-lg shadow-primary/20">Launch Startup</Button>
          </Link>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { label: "Profile Views", value: "1,284", growth: "+12%", icon: Users },
          { label: "Applications", value: "42", growth: "+5%", icon: Briefcase },
          { label: "Network Size", value: "348", growth: "+18%", icon: Rocket },
          { label: "Messages", value: "12", growth: "3 new", icon: MessageSquare },
        ].map((stat) => (
          <div key={stat.label} className="p-6 rounded-3xl border bg-card glass-dark hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <stat.icon className="h-5 w-5" />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.growth.includes('+') ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'}`}>
                {stat.growth}
              </span>
            </div>
            <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content: Recent Activity */}
        <div className="lg:col-span-2 space-y-8">
          <section className="p-8 rounded-3xl border bg-card/50 glass-dark">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold">Recent Updates</h2>
              <Link href="/feed" className="text-sm font-medium text-primary hover:underline">View Feed</Link>
            </div>
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4 p-4 rounded-2xl border bg-background/50 hover:bg-muted transition-all group">
                  <div className="h-12 w-12 rounded-xl bg-muted shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-bold">InnovateAI</span> launched a new feature: <span className="text-primary font-medium">Neural Engine v2</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">2 hours ago • Product Update</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          </section>

          <section className="p-8 rounded-3xl border bg-card/50 glass-dark">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold">Recommended for You</h2>
              <Button variant="ghost" size="sm">Refresh</Button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="p-6 rounded-2xl border bg-background/50 hover:border-primary/50 transition-all">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                    <Rocket className="h-5 w-5" />
                  </div>
                  <h4 className="font-bold mb-1">GrowthFlow</h4>
                  <p className="text-xs text-muted-foreground mb-4">SaaS • Series A</p>
                  <Button variant="outline" size="sm" className="w-full rounded-lg">Follow</Button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: Notifications & Upcoming */}
        <div className="space-y-8">
          <section className="p-8 rounded-3xl border bg-card shadow-xl">
            <h3 className="text-lg font-bold mb-6 flex items-center justify-between">
              Notifications
              <Bell className="h-4 w-4 text-muted-foreground" />
            </h3>
            <div className="space-y-4">
              {[
                "New application for Frontend dev",
                "Sarah Chen started following you",
                "Your startup was featured today!"
              ].map((note, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted transition-colors cursor-pointer">
                  <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                  <p className="text-sm leading-tight">{note}</p>
                </div>
              ))}
            </div>
            <Button variant="link" className="w-full mt-6 text-xs text-muted-foreground">View all notifications</Button>
          </section>

          <section className="p-8 rounded-3xl border border-primary/20 bg-primary/5">
            <h3 className="text-lg font-bold mb-4">Startup Goal</h3>
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-medium mb-1">
                <span>Profile Completion</span>
                <span>85%</span>
              </div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: '85%' }} />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mt-4">
                Complete your startup metrics to unlock verified status and better visibility.
              </p>
              <Button size="sm" className="w-full rounded-lg mt-4">Complete Profile</Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
