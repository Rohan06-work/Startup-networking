"use client";

import Link from "next/link";
import { useMemo, useState, useEffect, useRef } from "react";
import {
  Activity,
  ArrowUpRight,
  Building2,
  CircleDot,
  Filter,
  Link2,
  Network,
  Search,
  Sparkles,
  Users,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils/helpers";
import { motion, AnimatePresence } from "framer-motion";

type NodeType = "me" | "founder" | "startup";

interface ClusterNode {
  id: string;
  label: string;
  subtitle?: string;
  meta?: string;
  avatarUrl?: string | null;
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

type PositionedNode = ClusterNode & {
  x: number;
  y: number;
  degree: number;
};

const FILTERS: Array<{ value: "all" | NodeType; label: string; icon: typeof Network }> = [
  { value: "all", label: "All", icon: Network },
  { value: "founder", label: "Founders", icon: Users },
  { value: "startup", label: "Startups", icon: Building2 },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angle = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  };
}

function nodeTone(type: NodeType) {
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

function getNodeSize(node: PositionedNode) {
  if (node.type === "me") return "h-14 w-14 text-sm";
  if (node.degree > 2) return "h-12 w-12 text-xs";
  return "h-10 w-10 text-xs";
}

export function ConnectionClusterMap({
  meLabel,
  foundersCount,
  startupsCount,
  connectionsCount,
  nodes,
  edges,
}: ConnectionClusterMapProps) {
  const meNode = nodes.find((node) => node.type === "me");
  const [activeType, setActiveType] = useState<"all" | NodeType>("all");
  const [activeNodeId, setActiveNodeId] = useState<string>(meNode?.id ?? nodes[0]?.id ?? "");
  const [query, setQuery] = useState("");

  // Zoom and Scale state
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Drag and drop positions
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);



  const handlePointerDown = (nodeId: string, event: React.PointerEvent) => {
    event.preventDefault();
    setDraggedNodeId(nodeId);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (nodeId: string, event: React.PointerEvent) => {
    if (draggedNodeId !== nodeId || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    // Divide client offset by scale factor to keep layout bounds sync
    const dx = (event.clientX - rect.left) / scale;
    const dy = (event.clientY - rect.top) / scale;
    
    // Normalize dimensions relative to scale factor
    const unscaledWidth = rect.width / scale;
    const unscaledHeight = rect.height / scale;

    const x = Math.max(3, Math.min(97, (dx / unscaledWidth) * 100));
    const y = Math.max(3, Math.min(97, (dy / unscaledHeight) * 100));
    
    setNodePositions((prev) => ({
      ...prev,
      [nodeId]: { x, y },
    }));
  };

  const handlePointerUp = (nodeId: string, event: React.PointerEvent) => {
    if (draggedNodeId === nodeId) {
      setDraggedNodeId(null);
      (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
    }
  };

  const degreeByNode = useMemo(() => {
    const degree = new Map<string, number>();
    for (const node of nodes) degree.set(node.id, 0);
    for (const edge of edges) {
      degree.set(edge.from, (degree.get(edge.from) ?? 0) + 1);
      degree.set(edge.to, (degree.get(edge.to) ?? 0) + 1);
    }
    return degree;
  }, [edges, nodes]);

  const { positionedNodes, nodeById } = useMemo(() => {
    const founders = nodes.filter((node) => node.type === "founder");
    const startups = nodes.filter((node) => node.type === "startup");
    const center = { x: 50, y: 50 };
    const map = new Map<string, PositionedNode>();

    if (meNode) {
      map.set(meNode.id, { ...meNode, ...center, degree: degreeByNode.get(meNode.id) ?? 0 });
    }

    founders.forEach((node, index) => {
      const angle = (index / Math.max(founders.length, 1)) * 360 - 95;
      const radius = founders.length > 8 ? 27 : 25;
      const pos = polarToCartesian(center.x, center.y, radius, angle);
      map.set(node.id, { ...node, ...pos, degree: degreeByNode.get(node.id) ?? 0 });
    });

    startups.forEach((node, index) => {
      const angle = (index / Math.max(startups.length, 1)) * 360 - 75;
      const radius = startups.length > 14 ? 42 : 39;
      const pos = polarToCartesian(center.x, center.y, radius, angle);
      map.set(node.id, { ...node, ...pos, degree: degreeByNode.get(node.id) ?? 0 });
    });

    return {
      positionedNodes: [...map.values()],
      nodeById: map,
    };
  }, [degreeByNode, meNode, nodes]);

  // Synchronize coordinates when parent data updates
  useEffect(() => {
    const initial: Record<string, { x: number; y: number }> = {};
    positionedNodes.forEach((node) => {
      initial[node.id] = { x: node.x, y: node.y };
    });
    setNodePositions(initial);
  }, [positionedNodes]);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleNodes = useMemo(() => {
    return positionedNodes.filter((node) => {
      if (node.type === "me") return true;
      const matchesType = activeType === "all" || node.type === activeType;
      const haystack = `${node.label} ${node.subtitle ?? ""} ${node.meta ?? ""}`.toLowerCase();
      return matchesType && (!normalizedQuery || haystack.includes(normalizedQuery));
    });
  }, [activeType, normalizedQuery, positionedNodes]);

  const visibleNodeSet = useMemo(() => new Set(visibleNodes.map((node) => node.id)), [visibleNodes]);
  const visibleEdges = useMemo(
    () => edges.filter((edge) => visibleNodeSet.has(edge.from) && visibleNodeSet.has(edge.to)),
    [edges, visibleNodeSet]
  );

  const selectedNode = nodeById.get(activeNodeId) ?? nodeById.get(meNode?.id ?? "") ?? positionedNodes[0];
  const relatedNodeIds = useMemo(() => {
    if (!selectedNode) return new Set<string>();
    const ids = new Set<string>([selectedNode.id]);
    for (const edge of edges) {
      if (edge.from === selectedNode.id) ids.add(edge.to);
      if (edge.to === selectedNode.id) ids.add(edge.from);
    }
    return ids;
  }, [edges, selectedNode]);

  const listNodes = visibleNodes
    .filter((node) => node.type !== "me")
    .sort((a, b) => b.degree - a.degree || a.label.localeCompare(b.label));

  const visibleFounders = visibleNodes.filter((node) => node.type === "founder").length;
  const visibleStartups = visibleNodes.filter((node) => node.type === "startup").length;
  const hasNetwork = nodes.length > 1;

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.9fr)]">
      <div className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-card/90 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)] backdrop-blur-xl">
        <div className="flex flex-col gap-4 border-b border-border/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-black text-foreground">
              <Network className="h-4 w-4 text-blue-600" />
              Live ecosystem graph
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {visibleEdges.length} visible paths across {Math.max(visibleNodes.length - 1, 0)} mapped nodes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => {
              const Icon = item.icon;
              const isActive = activeType === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setActiveType(item.value)}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-all",
                    isActive
                      ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm dark:border-blue-900/60 dark:bg-blue-950/45 dark:text-blue-300"
                      : "border-border/70 bg-white/60 text-muted-foreground hover:bg-muted/70 hover:text-foreground dark:bg-card/50"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative p-4 sm:p-6">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.20)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.20)_1px,transparent_1px)] bg-[size:28px_28px]" />
          
          <div className="relative mx-auto aspect-square w-full max-w-[720px] overflow-hidden rounded-[1.5rem] border border-border/70 bg-[linear-gradient(145deg,hsl(var(--background)/0.92),hsl(var(--card)/0.76))] shadow-inner">
            
            {/* Floating Zoom Controls */}
            <div className="absolute right-4 top-4 z-20 flex flex-col gap-1.5 rounded-xl border border-border/80 bg-white/70 p-1 backdrop-blur-md shadow-sm dark:bg-card/70 pointer-events-auto">
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(1.6, s + 0.15))}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted/75 hover:text-foreground"
                title="Zoom In"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.65, s - 0.15))}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted/75 hover:text-foreground"
                title="Zoom Out"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setScale(1)}
                className="flex h-8 w-8 items-center justify-center text-xs font-bold text-muted-foreground hover:bg-muted/75 hover:text-foreground border-t border-border/60 mt-0.5 pt-0.5"
                title="Reset Zoom"
              >
                1:1
              </button>
            </div>

            {/* Scaling Viewport */}
            <div
              ref={containerRef}
              className="absolute inset-0 h-full w-full origin-center select-none"
              style={{ transform: `scale(${scale})`, transition: "transform 150ms cubic-bezier(0.16, 1, 0.3, 1)" }}
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full pointer-events-none select-none">
                <defs>
                  <linearGradient id="networkLine" x1="0%" x2="100%" y1="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(37,99,235,0.36)" />
                    <stop offset="50%" stopColor="rgba(16,185,129,0.32)" />
                    <stop offset="100%" stopColor="rgba(245,158,11,0.30)" />
                  </linearGradient>
                  <radialGradient id="networkCore" cx="50%" cy="50%">
                    <stop offset="0%" stopColor="rgba(37,99,235,0.18)" />
                    <stop offset="100%" stopColor="rgba(37,99,235,0)" />
                  </radialGradient>
                </defs>

                <circle cx="50" cy="50" r="17" fill="url(#networkCore)" />
                {[18, 29, 42].map((radius) => (
                  <circle
                    key={radius}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="rgba(100,116,139,0.18)"
                    strokeWidth="0.35"
                    strokeDasharray={radius === 42 ? "2 2.8" : "1.2 2.4"}
                  />
                ))}

                {visibleEdges.map((edge) => {
                  const from = nodeById.get(edge.from);
                  const to = nodeById.get(edge.to);
                  if (!from || !to) return null;
                  
                  const fromX = nodePositions[from.id]?.x ?? from.x;
                  const fromY = nodePositions[from.id]?.y ?? from.y;
                  const toX = nodePositions[to.id]?.x ?? to.x;
                  const toY = nodePositions[to.id]?.y ?? to.y;

                  const isActive = relatedNodeIds.has(from.id) && relatedNodeIds.has(to.id);
                  return (
                    <line
                      key={`${edge.from}-${edge.to}`}
                      x1={fromX}
                      y1={fromY}
                      x2={toX}
                      y2={toY}
                      stroke={isActive ? "url(#networkLine)" : "rgba(100,116,139,0.20)"}
                      strokeWidth={isActive ? "0.7" : "0.38"}
                      strokeLinecap="round"
                      className={cn(isActive && "connection-line-glow")}
                    />
                  );
                })}
              </svg>

              {visibleNodes.map((node) => {
                const tone = nodeTone(node.type);
                const isSelected = selectedNode?.id === node.id;
                const isRelated = relatedNodeIds.has(node.id);
                const InitialIcon = tone.icon;
                
                const x = nodePositions[node.id]?.x ?? node.x;
                const y = nodePositions[node.id]?.y ?? node.y;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onPointerDown={(e) => handlePointerDown(node.id, e)}
                    onPointerMove={(e) => handlePointerMove(node.id, e)}
                    onPointerUp={(e) => handlePointerUp(node.id, e)}
                    onClick={() => setActiveNodeId(node.id)}
                    onMouseEnter={() => setActiveNodeId(node.id)}
                    className={cn(
                      "group absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-black shadow-[0_18px_32px_-24px_rgba(15,23,42,0.65)] ring-8 transition-shadow duration-200 cursor-grab active:cursor-grabbing select-none touch-none",
                      getNodeSize(node),
                      tone.dot,
                      !isRelated && selectedNode ? "opacity-45" : "opacity-100",
                      isSelected && "scale-110 shadow-[0_22px_40px_-24px_rgba(37,99,235,0.70)]"
                    )}
                    style={{ left: `${x}%`, top: `${y}%`, touchAction: "none" }}
                    aria-label={`Inspect ${node.label}`}
                    title={node.subtitle ? `${node.label} - ${node.subtitle}` : node.label}
                  >
                    {isSelected && (
                      <span className="absolute inset-[-12px] rounded-full border border-blue-500/30 animate-ring-halo pointer-events-none" />
                    )}
                    <span className={cn("absolute inset-[-8px] rounded-full opacity-0 blur-md transition-opacity group-hover:opacity-100", tone.halo)} />
                    {node.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={node.avatarUrl} alt="" className="relative h-full w-full rounded-full object-cover pointer-events-none" />
                    ) : node.type === "startup" ? (
                      <InitialIcon className="relative h-4 w-4 pointer-events-none" />
                    ) : (
                      <span className="relative pointer-events-none">{getInitials(node.label)}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {!hasNetwork && (
              <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-dashed border-border bg-card/85 p-4 text-center backdrop-blur-xl z-20">
                <p className="text-sm font-black text-foreground">Your map is ready for its first connections.</p>
                <p className="mt-1 text-xs text-muted-foreground">Connect with founders or follow startups to populate the graph.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-[1.5rem] border border-border/80 bg-card/90 p-4 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)] backdrop-blur-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase text-muted-foreground">Selected node</p>
              <h2 className="mt-2 text-xl font-black leading-tight text-foreground">{selectedNode?.label ?? meLabel}</h2>
              {selectedNode?.subtitle && <p className="mt-1 text-sm font-semibold text-muted-foreground">{selectedNode.subtitle}</p>}
            </div>
            {selectedNode && (
              <span className={cn("shrink-0 rounded-full border px-2.5 py-1 text-xs font-black capitalize", nodeTone(selectedNode.type).panel)}>
                {selectedNode.type === "me" ? "You" : selectedNode.type}
              </span>
            )}
          </div>

          {selectedNode?.meta && <p className="mt-4 text-sm text-muted-foreground">{selectedNode.meta}</p>}

          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-border/70 bg-white/60 p-3 text-center dark:bg-card/50">
              <Activity className="mx-auto mb-1 h-4 w-4 text-blue-600" />
              <p className="text-lg font-black">{selectedNode?.degree ?? connectionsCount}</p>
              <p className="text-[10px] font-bold text-muted-foreground">Paths</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-white/60 p-3 text-center dark:bg-card/50">
              <Users className="mx-auto mb-1 h-4 w-4 text-emerald-600" />
              <p className="text-lg font-black">{visibleFounders}</p>
              <p className="text-[10px] font-bold text-muted-foreground">Founders</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-white/60 p-3 text-center dark:bg-card/50">
              <Building2 className="mx-auto mb-1 h-4 w-4 text-amber-600" />
              <p className="text-lg font-black">{visibleStartups}</p>
              <p className="text-[10px] font-bold text-muted-foreground">Startups</p>
            </div>
          </div>

          {selectedNode && (
            <Link
              href={selectedNode.href}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-600 bg-blue-600 px-4 text-sm font-bold text-white shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)] transition-all hover:bg-blue-700"
            >
              Open profile
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        <div className="rounded-[1.5rem] border border-border/80 bg-card/90 p-4 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)] backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-foreground">Map index</p>
              <p className="text-xs text-muted-foreground">Search and inspect mapped nodes.</p>
            </div>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </div>

          <label className="mt-4 flex h-11 items-center gap-2 rounded-xl border border-border/80 bg-white/70 px-3 text-sm shadow-inner dark:bg-card/50">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search founders or startups"
              className="min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
            />
          </label>

          <div className="mt-4 max-h-[360px] space-y-2 overflow-y-auto pr-1 custom-scrollbar">
            {listNodes.length > 0 ? (
              listNodes.slice(0, 18).map((node) => {
                const tone = nodeTone(node.type);
                const Icon = node.type === "founder" ? Users : Building2;
                return (
                  <button
                    key={`list-${node.id}`}
                    type="button"
                    onClick={() => setActiveNodeId(node.id)}
                    onMouseEnter={() => setActiveNodeId(node.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5",
                      activeNodeId === node.id
                        ? "border-blue-200 bg-blue-50/80 dark:border-blue-900/60 dark:bg-blue-950/35"
                        : "border-border/70 bg-white/60 hover:border-primary/25 hover:bg-white dark:bg-card/50 dark:hover:bg-card/80"
                    )}
                  >
                    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", tone.panel)}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-black text-foreground">{node.label}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{node.subtitle || node.meta}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/70 px-2 py-1 text-[10px] font-black text-muted-foreground">
                      <Link2 className="h-3 w-3" />
                      {node.degree}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-5 text-center">
                <Sparkles className="mx-auto h-5 w-5 text-muted-foreground" />
                <p className="mt-2 text-sm font-bold text-foreground">No matching nodes</p>
                <p className="mt-1 text-xs text-muted-foreground">Try a different search or switch the filter back to all.</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </section>
  );
}
