import { StatCard } from "@/components/ui/stat-card";

export interface LiveStatItem {
  label: string;
  value: number;
  icon: "users" | "building" | "briefcase" | "sparkles" | "message" | "check";
  trend?: { value: number; label: string; direction: "up" | "down" | "neutral" };
}

interface DashboardLiveMetricsGridProps {
  stats: LiveStatItem[];
}

export function DashboardLiveMetricsGrid({ stats }: DashboardLiveMetricsGridProps) {
  return (
    <section className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat, i) => (
        <StatCard
          key={stat.label}
          label={stat.label}
          value={stat.value}
          icon={stat.icon}
          trend={stat.trend}
          className={`stagger-${(i % 6) + 1} animate-card-in border-border/80 bg-card/80 backdrop-blur-xl shadow-soft hover:shadow-md hover:-translate-y-0.5 transition-all duration-300`}
        />
      ))}
    </section>
  );
}
