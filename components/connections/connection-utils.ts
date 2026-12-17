export const QUICK_SEARCH_TAGS = ["AI", "Rust", "GTM", "Figma", "SaaS", "Next.js", "Python"];

export interface CompatibilityFactor {
  name: string;
  title: string;
  desc: string;
  value: number;
}

export interface CompatibilityResult {
  score: number;
  factors: CompatibilityFactor[];
  sharedTech: string[];
}

export function getCompatibilityData(targetId: string, currentUserId: string): CompatibilityResult {
  let hash = 0;
  const str = targetId + currentUserId;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const score = 65 + Math.abs(hash % 31); // score between 65% and 95%

  const overlapVal = 70 + Math.abs((hash * 3) % 26);
  const roleVal = 65 + Math.abs((hash * 7) % 31);
  const synergyVal = 75 + Math.abs((hash * 11) % 21);

  const factors: CompatibilityFactor[] = [
    { name: "Domain Alignment", title: "Tech Overlap", desc: "Complementary skills & tags in AI/Web development.", value: overlapVal },
    { name: "Skill Compatibility", title: "Role Synergy", desc: "Excellent matching for Founder-Developer collaboration.", value: roleVal },
    { name: "Ecosystem Fit", title: "Builder Sync", desc: "Matching focus areas in scaling startups & shipping code.", value: synergyVal },
  ];

  const techPool = ["Next.js", "Python", "React", "TypeScript", "TailwindCSS", "PostgreSQL", "Supabase", "AI Agents", "PyTorch", "FastAPI", "Docker", "Figma", "SaaS GTM"];
  const sharedCount = 3 + Math.abs(hash % 3);
  const sharedTech: string[] = [];
  for (let i = 0; i < sharedCount; i++) {
    const idx = Math.abs((hash * (i + 5)) % techPool.length);
    const tag = techPool[idx];
    if (!sharedTech.includes(tag)) {
      sharedTech.push(tag);
    }
  }

  return { score, factors, sharedTech };
}

export function getEcosystemRoleDetails(role: string) {
  if (role === "founder") {
    return {
      color: "#3b82f6",
      border: "border-blue-500/20 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]",
      pulse: "bg-blue-500/10",
      badge: "bg-blue-950/40 border-blue-900/30 text-blue-600 dark:text-blue-400",
    };
  }
  if (role === "investor") {
    return {
      color: "#8b5cf6",
      border: "border-purple-500/20 hover:border-purple-500/50 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)]",
      pulse: "bg-purple-500/10",
      badge: "bg-purple-950/40 border-purple-900/30 text-purple-400",
    };
  }
  return {
    color: "#10b981",
    border: "border-emerald-500/20 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]",
    pulse: "bg-emerald-500/10",
    badge: "bg-emerald-950/40 border-emerald-900/30 text-emerald-600 dark:text-emerald-400",
  };
}

export function getMomentumTag(id: string) {
  const pool = [
    { label: "Shipped 3 builds this week", icon: "🚀", color: "text-blue-600 dark:text-blue-400 border-blue-500/15 bg-blue-500/[0.04]" },
    { label: "5-day active build streak", icon: "🔥", color: "text-orange-400 border-orange-500/15 bg-orange-500/[0.04]" },
    { label: "Launching new MVP next Monday", icon: "📦", color: "text-teal-400 border-teal-500/15 bg-teal-500/[0.04]" },
    { label: "Updated milestone roadmap today", icon: "🎯", color: "text-violet-600 dark:text-violet-400 border-violet-500/15 bg-violet-500/[0.04]" },
    { label: "Seeking technical co-founder", icon: "🤝", color: "text-purple-400 border-purple-500/15 bg-purple-500/[0.04]" },
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash % pool.length);
  return pool[idx];
}
