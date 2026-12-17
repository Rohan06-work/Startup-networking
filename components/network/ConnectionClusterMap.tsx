"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useRef } from "react";
import { Network } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { startConversation } from "@/lib/actions/message.actions";
import {
  NodeType,
  ClusterNode,
  ClusterEdge,
  ConnectionClusterMapProps,
  PositionedNode,
  FILTERS,
  polarToCartesian,
} from "./cluster-map-types";
import { ClusterMapZoomControls } from "./ClusterMapZoomControls";
import { ClusterMapPhysicsControls } from "./ClusterMapPhysicsControls";
import { ClusterMapCanvas } from "./ClusterMapCanvas";
import { ClusterMapDetailAside } from "./ClusterMapDetailAside";
import { useClusterMapPhysics } from "./useClusterMapPhysics";

export function ConnectionClusterMap({
  meLabel,
  foundersCount: _foundersCount,
  startupsCount: _startupsCount,
  connectionsCount,
  nodes,
  edges,
}: ConnectionClusterMapProps) {
  const meNode = nodes.find((node) => node.type === "me");
  const router = useRouter();
  const [activeType, setActiveType] = useState<"all" | NodeType>("all");
  const [activeNodeId, setActiveNodeId] = useState<string>(meNode?.id ?? nodes[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [scale, setScale] = useState(1);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const {
    positionsRef,
    kAttract,
    setKAttract,
    kGravity,
    setKGravity,
    showParticles,
    setShowParticles,
    freezePhysics,
    setFreezePhysics,
    lockedNodes,
    setLockedNodes,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useClusterMapPhysics({
    nodes: positionedNodes,
    edges,
    nodeById,
    scale,
    containerRef,
  });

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
            <ClusterMapZoomControls
              onZoomIn={() => setScale((s) => Math.min(1.6, s + 0.15))}
              onZoomOut={() => setScale((s) => Math.max(0.65, s - 0.15))}
              onReset={() => setScale(1)}
            />

            <ClusterMapPhysicsControls
              kAttract={kAttract}
              setKAttract={setKAttract}
              kGravity={kGravity}
              setKGravity={setKGravity}
              showParticles={showParticles}
              setShowParticles={setShowParticles}
              freezePhysics={freezePhysics}
              setFreezePhysics={setFreezePhysics}
            />

            <ClusterMapCanvas
              containerRef={containerRef}
              scale={scale}
              showParticles={showParticles}
              visibleNodes={visibleNodes}
              visibleEdges={visibleEdges}
              nodeById={nodeById}
              positionsRef={positionsRef}
              selectedNode={selectedNode}
              relatedNodeIds={relatedNodeIds}
              hasNetwork={hasNetwork}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onSelectNode={setActiveNodeId}
            />
          </div>
        </div>
      </div>

      <ClusterMapDetailAside
        selectedNode={selectedNode}
        meNode={meNode}
        meLabel={meLabel}
        connectionsCount={connectionsCount}
        visibleFounders={visibleFounders}
        visibleStartups={visibleStartups}
        lockedNodes={lockedNodes}
        onToggleLock={(id) => setLockedNodes((prev) => ({ ...prev, [id]: !prev[id] }))}
        actionLoading={actionLoading}
        onMessage={handleMessage}
        query={query}
        onQueryChange={setQuery}
        listNodes={listNodes}
        activeNodeId={activeNodeId}
        onSelectNode={setActiveNodeId}
      />
    </section>
  );
}
export type { ClusterNode, ClusterEdge, ConnectionClusterMapProps } from "./cluster-map-types";
