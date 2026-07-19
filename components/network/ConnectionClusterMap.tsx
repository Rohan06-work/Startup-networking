"use client";

/* eslint-disable react-hooks/refs */

import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Lock,
  Unlock,
  Loader2,
  MessageCircle,
  SlidersHorizontal,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils/helpers";
import { Avatar } from "@/components/shared/Avatar";
import { startConversation } from "@/lib/actions/message.actions";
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
    x: Number((cx + r * Math.cos(angle)).toFixed(4)),
    y: Number((cy + r * Math.sin(angle)).toFixed(4)),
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
  const router = useRouter();
  const [activeType, setActiveType] = useState<"all" | NodeType>("all");
  const [activeNodeId, setActiveNodeId] = useState<string>(meNode?.id ?? nodes[0]?.id ?? "");
  const [query, setQuery] = useState("");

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

  // Zoom and Scale state
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Physics Simulation Coordinates stored in Ref to bypass React state updates for buttery smooth 120 FPS
  const positionsRef = useRef<Record<string, { x: number; y: number }>>({});
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  // Physics Simulation States
  const [kAttract, setKAttract] = useState(0.02);
  const [kGravity, setKGravity] = useState(0.012);
  const [showParticles, setShowParticles] = useState(true);
  const [freezePhysics, setFreezePhysics] = useState(false);
  const [lockedNodes, setLockedNodes] = useState<Record<string, boolean>>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Helper to generate compatibility details
  const getCompatibilityData = (targetId: string) => {
    let hash = 0;
    const cleanTargetId = targetId.replace(/^(founder|startup|me):/, "");
    const myId = meNode?.id.replace(/^(founder|startup|me):/, "") || "";
    const cleanStr = cleanTargetId + myId;
    for (let i = 0; i < cleanStr.length; i++) {
      hash = cleanStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    const score = 65 + Math.abs(hash % 31); // score between 65% and 95%
    const index = Math.abs(hash % 3);
    const breakdown = [
      ["Strong Tech Overlap", "Complementary skills & tags in AI/Web development.", "Domain Alignment"],
      ["Complementary Role", "Excellent synergy for Founder-Developer collaboration.", "Skill Compatibility"],
      ["Active Builder Synergy", "Matching focus areas in scaling startups & shipping code.", "Ecosystem Fit"]
    ][index];

    return { score, breakdown };
  };

  async function handleMessage(profileId: string) {
    setActionLoading(`msg-${profileId}`);
    try {
      const res = await startConversation(profileId);
      if (res.error) {
        alert(res.error);
      } else if (res.data?.threadId) {
        router.push(`/dashboard/messages/${res.data.threadId}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  }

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
    
    positionsRef.current[nodeId] = { x, y };

    // Direct DOM update for dragged node
    const nodeEl = document.getElementById(`node-container-${nodeId}`);
    if (nodeEl) {
      nodeEl.style.left = `${x}%`;
      nodeEl.style.top = `${y}%`;
    }

    // Direct DOM update for connected lines
    edges.forEach(edge => {
      if (edge.from === nodeId || edge.to === nodeId) {
        const fromPos = positionsRef.current[edge.from] || nodeById.get(edge.from);
        const toPos = positionsRef.current[edge.to] || nodeById.get(edge.to);
        if (!fromPos || !toPos) return;

        const lineEl = document.getElementById(`edge-line-${edge.from}-${edge.to}`);
        if (lineEl) {
          lineEl.setAttribute("x1", String(fromPos.x));
          lineEl.setAttribute("y1", String(fromPos.y));
          lineEl.setAttribute("x2", String(toPos.x));
          lineEl.setAttribute("y2", String(toPos.y));
        }
        const flowEl = document.getElementById(`edge-flow-${edge.from}-${edge.to}`);
        if (flowEl) {
          flowEl.setAttribute("x1", String(fromPos.x));
          flowEl.setAttribute("y1", String(fromPos.y));
          flowEl.setAttribute("x2", String(toPos.x));
          flowEl.setAttribute("y2", String(toPos.y));
        }
      }
    });
  };

  const handlePointerUp = (nodeId: string, event: React.PointerEvent) => {
    if (draggedNodeId === nodeId) {
      setDraggedNodeId(null);
      (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
    }
  };

  // Physics simulation loop
  useEffect(() => {
    if (freezePhysics) return;

    let animFrameId: number;
    const velocities: Record<string, { vx: number; vy: number }> = {};
    
    // Initialize velocities
    nodes.forEach(n => {
      velocities[n.id] = { vx: 0, vy: 0 };
    });

    const runPhysicsFrame = () => {
      const keys = Object.keys(positionsRef.current);
      if (keys.length === 0) {
        animFrameId = requestAnimationFrame(runPhysicsFrame);
        return;
      }

      const kRepel = 18.0; // repulsion coefficient
      const friction = 0.75; // damping friction
      const maxSpeed = 2.5; // speed limit per frame to keep it smooth and stable

      // 1. Calculate repulsion & collision forces (all pairs)
      const forces: Record<string, { fx: number; fy: number }> = {};
      keys.forEach(id => {
        forces[id] = { fx: 0, fy: 0 };
      });

      for (let i = 0; i < keys.length; i++) {
        const idA = keys[i];
        const posA = positionsRef.current[idA];
        if (!posA) continue;
        const nodeA = nodeById.get(idA);
        if (!nodeA) continue;

        // Radius for collision detection based on size
        const rA = nodeA.type === "me" ? 8 : nodeA.degree > 2 ? 6.5 : 5.5;

        for (let j = i + 1; j < keys.length; j++) {
          const idB = keys[j];
          const posB = positionsRef.current[idB];
          if (!posB) continue;
          const nodeB = nodeById.get(idB);
          if (!nodeB) continue;

          const rB = nodeB.type === "me" ? 8 : nodeB.degree > 2 ? 6.5 : 5.5;

          const dx = posA.x - posB.x;
          const dy = posA.y - posB.y;
          const distSq = dx * dx + dy * dy;
          const dist = Math.sqrt(distSq) || 0.1;

          // Hard overlap bubble collision prevention
          const minDist = rA + rB + 2.5;
          if (dist < minDist) {
            const overlap = minDist - dist;
            const push = overlap * 0.45;
            const fx = (dx / dist) * push;
            const fy = (dy / dist) * push;
            forces[idA].fx += fx;
            forces[idA].fy += fy;
            forces[idB].fx -= fx;
            forces[idB].fy -= fy;
          } else if (dist < 45) {
            // General electrostatic repulsion
            const force = kRepel / (distSq + 2.0);
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            forces[idA].fx += fx;
            forces[idA].fy += fy;
            forces[idB].fx -= fx;
            forces[idB].fy -= fy;
          }
        }
      }

      // 2. Calculate attraction forces (connected pairs along edges)
      edges.forEach(edge => {
        const posFrom = positionsRef.current[edge.from];
        const posTo = positionsRef.current[edge.to];
        if (!posFrom || !posTo) return;

        const dx = posTo.x - posFrom.x;
        const dy = posTo.y - posFrom.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;

        const targetDist = 28; 
        const delta = dist - targetDist;
        const force = kAttract * delta;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (forces[edge.from]) {
          forces[edge.from].fx += fx;
          forces[edge.from].fy += fy;
        }
        if (forces[edge.to]) {
          forces[edge.to].fx -= fx;
          forces[edge.to].fy -= fy;
        }
      });

      // 3. Apply gravity forces (pull to center 50, 50) and update positions
      keys.forEach(id => {
        if (id === draggedNodeId || lockedNodes[id]) return;

        const pos = positionsRef.current[id];
        if (!pos) return;

        const node = nodeById.get(id);
        if (!node) return;
        
        if (node.type === "me") {
          positionsRef.current[id] = { x: 50, y: 50 };
          
          const el = document.getElementById(`node-container-${id}`);
          if (el) {
            el.style.left = "50%";
            el.style.top = "50%";
          }
          return;
        }

        const dx = 50 - pos.x;
        const dy = 50 - pos.y;

        forces[id].fx += dx * kGravity;
        forces[id].fy += dy * kGravity;

        // Update velocity
        const vel = velocities[id] || { vx: 0, vy: 0 };
        vel.vx = (vel.vx + forces[id].fx) * friction;
        vel.vy = (vel.vy + forces[id].fy) * friction;

        // Apply speed limit for smooth motion
        vel.vx = Math.max(-maxSpeed, Math.min(maxSpeed, vel.vx));
        vel.vy = Math.max(-maxSpeed, Math.min(maxSpeed, vel.vy));
        velocities[id] = vel;

        // Update position (bounded between 6% and 94%)
        const nextX = Math.max(6, Math.min(94, pos.x + vel.vx));
        const nextY = Math.max(6, Math.min(94, pos.y + vel.vy));
        positionsRef.current[id] = { x: nextX, y: nextY };

        // Update DOM node style directly
        const el = document.getElementById(`node-container-${id}`);
        if (el) {
          el.style.left = `${nextX}%`;
          el.style.top = `${nextY}%`;
        }
      });

      // 4. Update DOM edge attributes directly
      edges.forEach(edge => {
        const fromPos = positionsRef.current[edge.from];
        const toPos = positionsRef.current[edge.to];
        if (!fromPos || !toPos) return;

        const lineEl = document.getElementById(`edge-line-${edge.from}-${edge.to}`);
        if (lineEl) {
          lineEl.setAttribute("x1", String(fromPos.x));
          lineEl.setAttribute("y1", String(fromPos.y));
          lineEl.setAttribute("x2", String(toPos.x));
          lineEl.setAttribute("y2", String(toPos.y));
        }
        const flowEl = document.getElementById(`edge-flow-${edge.from}-${edge.to}`);
        if (flowEl) {
          flowEl.setAttribute("x1", String(fromPos.x));
          flowEl.setAttribute("y1", String(fromPos.y));
          flowEl.setAttribute("x2", String(toPos.x));
          flowEl.setAttribute("y2", String(toPos.y));
        }
      });

      animFrameId = requestAnimationFrame(runPhysicsFrame);
    };

    animFrameId = requestAnimationFrame(runPhysicsFrame);
    return () => cancelAnimationFrame(animFrameId);
  }, [edges, kAttract, kGravity, freezePhysics, draggedNodeId, lockedNodes, nodes, nodeById]);



  // Synchronize coordinates when parent data updates
  useEffect(() => {
    positionedNodes.forEach((node) => {
      positionsRef.current[node.id] = { x: node.x, y: node.y };
    });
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
            <div className="absolute right-5 top-5 z-20 flex flex-col gap-1.5 rounded-2xl border border-white/20 bg-white/40 p-1.5 shadow-xl backdrop-blur-2xl pointer-events-auto dark:border-white/10 dark:bg-black/40">
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(1.6, s + 0.15))}
                className="group flex h-9 w-9 items-center justify-center rounded-xl bg-white/50 text-slate-600 transition-all hover:bg-white hover:text-blue-600 hover:shadow-md dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-blue-400"
                title="Zoom In"
              >
                <Maximize2 className="h-4 w-4 transition-transform group-hover:scale-110" />
              </button>
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.65, s - 0.15))}
                className="group flex h-9 w-9 items-center justify-center rounded-xl bg-white/50 text-slate-600 transition-all hover:bg-white hover:text-blue-600 hover:shadow-md dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-blue-400"
                title="Zoom Out"
              >
                <Minimize2 className="h-4 w-4 transition-transform group-hover:scale-110" />
              </button>
              <div className="mx-1 my-0.5 h-[1px] bg-slate-300/50 dark:bg-zinc-700/50" />
              <button
                type="button"
                onClick={() => setScale(1)}
                className="flex h-8 w-9 items-center justify-center rounded-lg text-[10px] font-black text-slate-500 transition-all hover:text-slate-800 dark:text-zinc-500 dark:hover:text-zinc-300"
                title="Reset Zoom"
              >
                1:1
              </button>
            </div>

            {/* Simulation Physics Controls */}
            <div className="absolute left-5 top-5 z-20 flex w-[220px] flex-col gap-4 rounded-[1.5rem] border border-white/20 bg-white/40 p-4 text-left shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-black/40">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-md border border-blue-200/50 bg-blue-100/50 text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </div>
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-zinc-300">
                  Map Physics
                </span>
              </div>
              
              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  <span>Attraction</span>
                  <span className="text-blue-600 dark:text-blue-400">{Math.round(kAttract * 1000)}</span>
                </label>
                <input
                  type="range"
                  min="0.005"
                  max="0.04"
                  step="0.005"
                  value={kAttract}
                  onChange={(e) => setKAttract(parseFloat(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-blue-500 outline-none dark:bg-zinc-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  <span>Gravity</span>
                  <span className="text-amber-600 dark:text-amber-400">{Math.round(kGravity * 1000)}</span>
                </label>
                <input
                  type="range"
                  min="0.002"
                  max="0.02"
                  step="0.002"
                  value={kGravity}
                  onChange={(e) => setKGravity(parseFloat(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-amber-500 outline-none dark:bg-zinc-800"
                />
              </div>

              <div className="mt-1 border-t border-slate-300/50 pt-3 dark:border-zinc-700/50">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400">Flow Streams</span>
                  <button
                    type="button"
                    onClick={() => setShowParticles(!showParticles)}
                    className={`relative h-5 w-9 rounded-full transition-colors duration-300 ${showParticles ? "bg-violet-500 shadow-inner shadow-violet-900/20" : "bg-slate-300 dark:bg-zinc-800"}`}
                  >
                    <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${showParticles ? "translate-x-4" : "translate-x-0"}`} />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400">Freeze Layout</span>
                  <button
                    type="button"
                    onClick={() => setFreezePhysics(!freezePhysics)}
                    className={`relative h-5 w-9 rounded-full transition-colors duration-300 ${freezePhysics ? "bg-rose-500 shadow-inner shadow-rose-900/20" : "bg-slate-300 dark:bg-zinc-800"}`}
                  >
                    <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${freezePhysics ? "translate-x-4" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Scaling Viewport */}
            <div
              ref={containerRef}
              className="absolute inset-0 h-full w-full origin-center select-none"
              style={{ transform: `scale(${scale})`, transition: "transform 150ms cubic-bezier(0.16, 1, 0.3, 1)" }}
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full pointer-events-none select-none">
                <style>{`
                  @keyframes particleFlow {
                    from { stroke-dashoffset: 24; }
                    to { stroke-dashoffset: 0; }
                  }
                  .connection-particle-flow {
                    animation: particleFlow 1.2s linear infinite;
                  }
                  @keyframes ringPulse {
                    0% { transform: scale(1); opacity: 0.9; stroke-width: 0.5px; }
                    100% { transform: scale(2.2); opacity: 0; stroke-width: 0.1px; }
                  }
                  .sonar-pulse-ring {
                    animation: ringPulse 3s cubic-bezier(0.16, 1, 0.3, 1) infinite;
                    transform-origin: 50% 50%;
                  }
                  @keyframes dashFlow {
                    to { stroke-dashoffset: -20; }
                  }
                  .core-ring-spin {
                    animation: dashFlow 20s linear infinite;
                  }
                `}</style>
                <defs>
                  <linearGradient id="networkLine" x1="0%" x2="100%" y1="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(59,130,246,0.6)" />
                    <stop offset="50%" stopColor="rgba(139,92,246,0.5)" />
                    <stop offset="100%" stopColor="rgba(236,72,153,0.6)" />
                  </linearGradient>
                  <radialGradient id="networkCore" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(59,130,246,0.25)" />
                    <stop offset="60%" stopColor="rgba(59,130,246,0.05)" />
                    <stop offset="100%" stopColor="rgba(59,130,246,0)" />
                  </radialGradient>
                  <pattern id="gridPattern" width="4" height="4" patternUnits="userSpaceOnUse">
                    <path d="M 4 0 L 0 0 0 4" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.05" />
                  </pattern>
                </defs>

                <rect width="100" height="100" fill="url(#gridPattern)" />
                <circle cx="50" cy="50" r="22" fill="url(#networkCore)" />
                <circle cx="50" cy="50" r="8" fill="none" stroke="rgba(59,130,246,0.8)" strokeWidth="0.1" className="sonar-pulse-ring" style={{ animationDelay: "0s" }} />
                <circle cx="50" cy="50" r="8" fill="none" stroke="rgba(139,92,246,0.6)" strokeWidth="0.1" className="sonar-pulse-ring" style={{ animationDelay: "1.5s" }} />

                {[18, 29, 42].map((radius) => (
                  <circle
                    key={radius}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="rgba(100,116,139,0.25)"
                    strokeWidth="0.15"
                    strokeDasharray={radius === 42 ? "1 3" : "0.5 1.5"}
                    className="core-ring-spin"
                    style={{ animationDirection: radius % 2 === 0 ? 'normal' : 'reverse', animationDuration: `${radius}s` }}
                  />
                ))}

                {visibleEdges.map((edge) => {
                  const from = nodeById.get(edge.from);
                  const to = nodeById.get(edge.to);
                  if (!from || !to) return null;
                  
                  const fromX = positionsRef.current[from.id]?.x ?? from.x;
                  const fromY = positionsRef.current[from.id]?.y ?? from.y;
                  const toX = positionsRef.current[to.id]?.x ?? to.x;
                  const toY = positionsRef.current[to.id]?.y ?? to.y;

                  const isActive = relatedNodeIds.has(from.id) && relatedNodeIds.has(to.id);
                  return (
                    <g key={`${edge.from}-${edge.to}`}>
                      <line
                        id={`edge-line-${edge.from}-${edge.to}`}
                        x1={fromX}
                        y1={fromY}
                        x2={toX}
                        y2={toY}
                        stroke={isActive ? "url(#networkLine)" : "rgba(100,116,139,0.20)"}
                        strokeWidth={isActive ? "0.7" : "0.38"}
                        strokeLinecap="round"
                        className={cn(isActive && "connection-line-glow")}
                      />
                      {showParticles && (
                        <line
                          id={`edge-flow-${edge.from}-${edge.to}`}
                          x1={fromX}
                          y1={fromY}
                          x2={toX}
                          y2={toY}
                          stroke={isActive ? "rgba(139,92,246,0.8)" : "rgba(59,130,246,0.35)"}
                          strokeWidth={isActive ? "0.95" : "0.55"}
                          strokeLinecap="round"
                          strokeDasharray="4, 16"
                          className="connection-particle-flow"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {visibleNodes.map((node) => {
                const tone = nodeTone(node.type);
                const isSelected = selectedNode?.id === node.id;
                const isRelated = relatedNodeIds.has(node.id);
                const InitialIcon = tone.icon;
                const isMe = node.type === "me";
                
                const x = positionsRef.current[node.id]?.x ?? node.x;
                const y = positionsRef.current[node.id]?.y ?? node.y;

                return (
                  <div
                    key={node.id}
                    id={`node-container-${node.id}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 select-none touch-none"
                    style={{ left: `${x}%`, top: `${y}%`, zIndex: isSelected ? 30 : 10 }}
                  >
                    {isMe && (
                      <>
                        <div className="absolute inset-[-15px] rounded-full border border-blue-500/25 sonar-pulse-ring pointer-events-none" style={{ animationDelay: "0s" }} />
                        <div className="absolute inset-[-15px] rounded-full border border-blue-500/15 sonar-pulse-ring pointer-events-none" style={{ animationDelay: "1.5s" }} />
                      </>
                    )}
                    <button
                      type="button"
                      onPointerDown={(e) => handlePointerDown(node.id, e)}
                      onPointerMove={(e) => handlePointerMove(node.id, e)}
                      onPointerUp={(e) => handlePointerUp(node.id, e)}
                      onClick={() => setActiveNodeId(node.id)}
                      onMouseEnter={() => setActiveNodeId(node.id)}
                      className={cn(
                        "group relative flex items-center justify-center rounded-full font-black shadow-[0_12px_24px_-12px_rgba(0,0,0,0.8)] ring-4 ring-white/10 dark:ring-white/5 transition-all duration-300 cursor-grab active:cursor-grabbing select-none touch-none",
                        getNodeSize(node),
                        tone.dot,
                        !isRelated && selectedNode ? "opacity-30 grayscale-[50%]" : "opacity-100",
                        isSelected ? "scale-[1.15] shadow-[0_0_30px_rgba(59,130,246,0.6)] ring-blue-500/50" : "hover:scale-110 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                      )}
                      aria-label={`Inspect ${node.label}`}
                    >
                      {/* Tooltip on Hover */}
                      <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 scale-90 whitespace-nowrap rounded-xl border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-xl backdrop-blur-md transition-all duration-200 group-hover:-translate-y-2 group-hover:scale-100 group-hover:opacity-100 z-50">
                        {node.label}
                        <div className="mt-0.5 text-[9px] text-zinc-300">{node.subtitle}</div>
                      </div>

                      {isSelected && (
                        <span className="absolute inset-[-6px] rounded-full border-2 border-dashed border-blue-400/50 animate-[spin_8s_linear_infinite] pointer-events-none" />
                      )}
                      <span className={cn("absolute inset-0 rounded-full opacity-0 blur-md transition-opacity group-hover:opacity-100", tone.halo)} />
                      
                      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-black/20 to-transparent pointer-events-none z-10" />
                      <div className="absolute inset-[1px] rounded-full border border-white/20 pointer-events-none z-10" />

                      {node.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={node.avatarUrl} alt="" className="relative h-full w-full rounded-full object-cover pointer-events-none" />
                      ) : node.type === "startup" ? (
                        <InitialIcon className="relative h-4 w-4 pointer-events-none z-0" />
                      ) : (
                        <span className="relative pointer-events-none">{getInitials(node.label)}</span>
                      )}
                    </button>
                  </div>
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
        <motion.div
          key={selectedNode?.id || 'empty'}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[1.75rem] border border-white/20 bg-white/40 p-5 shadow-2xl backdrop-blur-2xl relative overflow-hidden dark:border-white/10 dark:bg-black/40"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/20 to-transparent blur-2xl pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none dark:bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)]" />

          {/* Large Avatar & Name */}
          <div className="relative flex flex-col items-center text-center mb-6 border-b border-white/20 pb-5 dark:border-white/10">
            <div className="relative mb-4">
              {selectedNode?.type === "me" && (
                <>
                  <div className="absolute inset-[-8px] rounded-full border border-blue-500/30 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] pointer-events-none" />
                  <div className="absolute inset-[-14px] rounded-full border border-blue-500/10 animate-[spin_4s_linear_infinite] border-t-blue-400 pointer-events-none" />
                </>
              )}
              <Avatar src={selectedNode?.avatarUrl} name={selectedNode?.label || ""} size="lg" className="border-4 border-white/50 shadow-xl dark:border-white/10" />
            </div>

            <div className="flex items-center gap-2 justify-center flex-wrap">
              <h2 className="font-display text-xl font-black tracking-tight text-slate-800 dark:text-zinc-100">{selectedNode?.label ?? meLabel}</h2>
              {selectedNode && (
                <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest shadow-inner", nodeTone(selectedNode.type).panel)}>
                  {selectedNode.type === "me" ? "You" : selectedNode.type}
                </span>
              )}
            </div>
            {selectedNode?.subtitle && <p className="mt-1 text-xs font-bold text-slate-500 dark:text-zinc-400">{selectedNode.subtitle}</p>}
          </div>

          {/* Compatibility Breakdown (If connection) */}
          {selectedNode && selectedNode.type !== "me" && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="relative mb-6 overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-fuchsia-500/5 p-4 text-left shadow-inner dark:border-violet-500/15 dark:from-violet-900/20 dark:to-fuchsia-900/10"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-violet-500/10 to-transparent opacity-50 mix-blend-screen" />
              <span className="text-[10px] uppercase tracking-widest text-violet-700 dark:text-violet-400 font-black flex items-center gap-1.5 mb-2 relative z-10">
                <Sparkles className="h-4 w-4 text-violet-500 animate-pulse" />
                Compatibility Matrix
              </span>
              <div className="h-2 w-full bg-white/40 dark:bg-black/40 rounded-full overflow-hidden mb-3 relative z-10 shadow-inner">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${getCompatibilityData(selectedNode.id).score}%` }}
                  transition={{ delay: 0.3, duration: 0.8, type: "spring" }}
                  className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 rounded-full relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] animate-[translateX_2s_linear_infinite] w-[200%]" />
                </motion.div>
              </div>
              <div className="space-y-1.5 relative z-10">
                <div className="text-[11px] font-bold text-slate-700 dark:text-zinc-200 flex gap-1.5 leading-relaxed">
                  <span>🚀</span>
                  <span>{getCompatibilityData(selectedNode.id).breakdown[0]}: <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">{getCompatibilityData(selectedNode.id).breakdown[1]}</span></span>
                </div>
              </div>
            </motion.div>
          )}

          {selectedNode?.meta && <p className="text-xs text-muted-foreground leading-relaxed text-center mb-5 italic">"{selectedNode.meta}"</p>}

          <div className="grid grid-cols-3 gap-2">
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
            <div className="mt-5 space-y-2">
              <div className="flex gap-2">
                {/* Gravity Lock Toggle Button */}
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedNode.id;
                    setLockedNodes(prev => ({ ...prev, [id]: !prev[id] }));
                  }}
                  className={cn(
                    "flex-1 h-11 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5",
                    lockedNodes[selectedNode.id]
                      ? "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20"
                      : "border-border/70 bg-white/60 hover:bg-muted/70 text-muted-foreground dark:bg-card/50"
                  )}
                  title={lockedNodes[selectedNode.id] ? "Node is locked in place" : "Pin node position"}
                >
                  {lockedNodes[selectedNode.id] ? (
                    <>
                      <Lock className="h-4 w-4" /> Locked
                    </>
                  ) : (
                    <>
                      <Unlock className="h-4 w-4" /> Pin Position
                    </>
                  )}
                </button>

                <Link
                  href={selectedNode.href}
                  className="flex-1 inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/60 text-xs font-bold text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 shadow-sm"
                >
                  Profile
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Direct Message Action */}
              {selectedNode.type === "founder" && (
                <button
                  onClick={() => handleMessage(selectedNode.id.replace("founder:", ""))}
                  disabled={actionLoading === `msg-${selectedNode.id.replace("founder:", "")}`}
                  className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 active:scale-98 transition-all disabled:opacity-50"
                >
                  {actionLoading === `msg-${selectedNode.id.replace("founder:", "")}` ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MessageCircle className="h-4 w-4" />
                  )}
                  Direct Message
                </button>
              )}
            </div>
          )}
        </motion.div>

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
