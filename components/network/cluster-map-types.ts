import { CircleDot, Users, Building2, Network } from "lucide-react";

export type NodeType = "me" | "founder" | "startup";

export interface ClusterNode {
  id: string;
  label: string;
  subtitle?: string;
  meta?: string;
  avatarUrl?: string | null;
  href: string;
  type: NodeType;
}

export interface ClusterEdge {
  from: string;
  to: string;
}

export interface ConnectionClusterMapProps {
  meLabel: string;
  foundersCount: number;
  startupsCount: number;
  connectionsCount: number;
  nodes: ClusterNode[];
  edges: ClusterEdge[];
}

export type PositionedNode = ClusterNode & {
  x: number;
  y: number;
  degree: number;
};

export const FILTERS: Array<{ value: "all" | NodeType; label: string; icon: typeof Network }> = [
  { value: "all", label: "All", icon: Network },
  { value: "founder", label: "Founders", icon: Users },
  { value: "startup", label: "Startups", icon: Building2 },
];

export function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angle = (angleDeg * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(angle)).toFixed(4)),
    y: Number((cy + r * Math.sin(angle)).toFixed(4)),
  };
}

export function nodeTone(type: NodeType) {
  if (type === "me") {
    return {
      dot: "bg-blue-600 text-white ring-blue-500/20",
      halo: "bg-blue-500/15",
      line: "rgba(37,99,235,0.46)",
      panel: "border-blue-200 bg-blue-50/80 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300",
      icon: CircleDot,
    };
  }

  if (type === "founder") {
    return {
      dot: "bg-emerald-600 text-white ring-emerald-500/20",
      halo: "bg-emerald-500/14",
      line: "rgba(5,150,105,0.44)",
      panel:
        "border-emerald-200 bg-emerald-50/80 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
      icon: Users,
    };
  }

  return {
    dot: "bg-amber-500 text-white ring-amber-500/20",
    halo: "bg-amber-500/15",
    line: "rgba(217,119,6,0.44)",
    panel: "border-amber-200 bg-amber-50/80 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/35 dark:text-amber-300",
    icon: Building2,
  };
}

export function getNodeSize(node: PositionedNode) {
  if (node.type === "me") return "h-14 w-14 text-sm";
  if (node.degree > 2) return "h-12 w-12 text-xs";
  return "h-10 w-10 text-xs";
}

export function getCompatibilityData(targetId: string, myNodeId?: string) {
  let hash = 0;
  const cleanTargetId = targetId.replace(/^(founder|startup|me):/, "");
  const myId = myNodeId?.replace(/^(founder|startup|me):/, "") || "";
  const cleanStr = cleanTargetId + myId;
  for (let i = 0; i < cleanStr.length; i++) {
    hash = cleanStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const score = 65 + Math.abs(hash % 31); // score between 65% and 95%
  const index = Math.abs(hash % 3);
  const breakdown = [
    ["Strong Tech Overlap", "Complementary skills & tags in AI/Web development.", "Domain Alignment"],
    ["Complementary Role", "Excellent synergy for Founder-Developer collaboration.", "Skill Compatibility"],
    ["Active Builder Synergy", "Matching focus areas in scaling startups & shipping code.", "Ecosystem Fit"],
  ][index];

  return { score, breakdown };
}
