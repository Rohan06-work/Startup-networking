"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Building2, Link2, Users } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

type NodeType = "me" | "founder" | "startup";

interface ClusterNode {
  id: string;
  label: string;
  subtitle?: string;
  href: string;
  type: NodeType;
}

interface ClusterEdge {
  from: string;
  to: string;
}

interface ConnectionClusterMapProps {
  meLabel: string;
  foundersCount: number;
  startupsCount: number;
  connectionsCount: number;
  nodes: ClusterNode[];
  edges: ClusterEdge[];
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angle = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  };
}

export function ConnectionClusterMap({
  meLabel,
  foundersCount,
  startupsCount,
  connectionsCount,
  nodes,
  edges,
}: ConnectionClusterMapProps) {
  const { positionedNodes, nodeById } = useMemo(() => {
    const meNode = nodes.find((node) => node.type === "me");
    const founders = nodes.filter((node) => node.type === "founder");
    const startups = nodes.filter((node) => node.type === "startup");
    const center = { x: 50, y: 50 };

    const map = new Map<string, ClusterNode & { x: number; y: number }>();
    if (meNode) {
      map.set(meNode.id, { ...meNode, ...center });
    }

    founders.forEach((node, index) => {
      const angle = (index / Math.max(founders.length, 1)) * 360 - 90;
      const pos = polarToCartesian(center.x, center.y, 24, angle);
      map.set(node.id, { ...node, ...pos });
    });

    startups.forEach((node, index) => {
      const angle = (index / Math.max(startups.length, 1)) * 360 - 80;
      const pos = polarToCartesian(center.x, center.y, 39, angle);
      map.set(node.id, { ...node, ...pos });
    });

    return {
      positionedNodes: [...map.values()],
      nodeById: map,
    };
  }, [nodes]);

  return (
    <section className="premium-card p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Connection Cluster Map</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            See your network graph and jump directly to connected profiles.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl border border-border/70 bg-card/60 px-3 py-2 text-center">
            <p className="text-xs text-muted-foreground">Founders</p>
            <p className="text-lg font-bold">{foundersCount}</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-card/60 px-3 py-2 text-center">
            <p className="text-xs text-muted-foreground">Startups</p>
            <p className="text-lg font-bold">{startupsCount}</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-card/60 px-3 py-2 text-center">
            <p className="text-xs text-muted-foreground">Connections</p>
            <p className="text-lg font-bold">{connectionsCount}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-[radial-gradient(circle_at_30%_18%,rgba(59,130,246,0.16),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(20,184,166,0.12),transparent_43%)] p-4 sm:p-6">
          <div className="relative mx-auto aspect-square w-full max-w-[640px]">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <circle cx="50" cy="50" r="24" fill="none" stroke="rgba(148,163,184,0.28)" strokeDasharray="2 2" />
              <circle cx="50" cy="50" r="39" fill="none" stroke="rgba(148,163,184,0.2)" strokeDasharray="2 2" />
              {edges.map((edge) => {
                const from = nodeById.get(edge.from);
                const to = nodeById.get(edge.to);
                if (!from || !to) return null;
                return (
                  <line
                    key={`${edge.from}-${edge.to}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke="rgba(148,163,184,0.35)"
                    strokeWidth="0.35"
                  />
                );
              })}
              {positionedNodes.map((node) => {
                const radius = node.type === "me" ? 3.8 : node.type === "founder" ? 3.1 : 2.8;
                const fill =
                  node.type === "me"
                    ? "rgb(37,99,235)"
                    : node.type === "founder"
                    ? "rgb(20,184,166)"
                    : "rgb(99,102,241)";
                return (
                  <g key={node.id}>
                    <circle cx={node.x} cy={node.y} r={radius} fill={fill} />
                  </g>
                );
              })}
            </svg>
            {positionedNodes.map((node) => (
              <Link
                key={node.id}
                href={node.href}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2 py-1 text-[11px] font-semibold shadow-sm backdrop-blur transition hover:scale-[1.02]",
                  node.type === "me"
                    ? "border-brand-400/40 bg-brand-500/20 text-white"
                    : node.type === "founder"
                    ? "border-teal-400/40 bg-teal-500/15 text-teal-50"
                    : "border-indigo-400/40 bg-indigo-500/15 text-indigo-50"
                )}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                title={node.subtitle ? `${node.label} • ${node.subtitle}` : node.label}
              >
                {node.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-foreground">{meLabel}</p>
          <p className="text-xs text-muted-foreground">
            Nodes are clickable. Founder nodes open profile pages and startup nodes open startup pages.
          </p>
          <div className="space-y-2">
            {nodes
              .filter((node) => node.type !== "me")
              .slice(0, 14)
              .map((node) => (
                <Link
                  key={`list-${node.id}`}
                  href={node.href}
                  className="flex items-center justify-between rounded-xl border border-border/70 bg-card/60 px-3 py-2 hover:bg-card/90"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{node.label}</p>
                    {node.subtitle && <p className="truncate text-xs text-muted-foreground">{node.subtitle}</p>}
                  </div>
                  {node.type === "founder" ? (
                    <Users className="h-4 w-4 text-teal-300" />
                  ) : node.type === "startup" ? (
                    <Building2 className="h-4 w-4 text-indigo-300" />
                  ) : (
                    <Link2 className="h-4 w-4 text-brand-300" />
                  )}
                </Link>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
