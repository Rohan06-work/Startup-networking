"use client";

import React, { useLayoutEffect } from "react";
import { cn, getInitials } from "@/lib/utils/helpers";
import {
  ClusterEdge,
  PositionedNode,
  nodeTone,
  getNodeSize,
} from "./cluster-map-types";

interface ClusterMapCanvasProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  scale: number;
  showParticles: boolean;
  visibleNodes: PositionedNode[];
  visibleEdges: ClusterEdge[];
  nodeById: Map<string, PositionedNode>;
  positionsRef: React.MutableRefObject<Record<string, { x: number; y: number }>>;
  selectedNode: PositionedNode | undefined;
  relatedNodeIds: Set<string>;
  hasNetwork: boolean;
  onPointerDown: (nodeId: string, event: React.PointerEvent) => void;
  onPointerMove: (nodeId: string, event: React.PointerEvent) => void;
  onPointerUp: (nodeId: string, event: React.PointerEvent) => void;
  onSelectNode: (nodeId: string) => void;
}

export function ClusterMapCanvas({
  containerRef,
  scale,
  showParticles,
  visibleNodes,
  visibleEdges,
  nodeById,
  positionsRef,
  selectedNode,
  relatedNodeIds,
  hasNetwork,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onSelectNode,
}: ClusterMapCanvasProps) {
  // Keep live physics positions synced to DOM after React renders without reading refs during render
  useLayoutEffect(() => {
    const positions = positionsRef.current;
    visibleNodes.forEach((node) => {
      const pos = positions[node.id];
      if (!pos) return;
      const el = document.getElementById(`node-container-${node.id}`);
      if (el) {
        el.style.left = `${pos.x}%`;
        el.style.top = `${pos.y}%`;
      }
    });
    visibleEdges.forEach((edge) => {
      const from = nodeById.get(edge.from);
      const to = nodeById.get(edge.to);
      if (!from || !to) return;
      const fromPos = positions[from.id] || from;
      const toPos = positions[to.id] || to;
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
  });

  return (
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
            style={{ animationDirection: radius % 2 === 0 ? "normal" : "reverse", animationDuration: `${radius}s` }}
          />
        ))}

        {visibleEdges.map((edge) => {
          const from = nodeById.get(edge.from);
          const to = nodeById.get(edge.to);
          if (!from || !to) return null;

          const fromX = from.x;
          const fromY = from.y;
          const toX = to.x;
          const toY = to.y;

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

        const x = node.x;
        const y = node.y;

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
              onPointerDown={(e) => onPointerDown(node.id, e)}
              onPointerMove={(e) => onPointerMove(node.id, e)}
              onPointerUp={(e) => onPointerUp(node.id, e)}
              onClick={() => onSelectNode(node.id)}
              onMouseEnter={() => onSelectNode(node.id)}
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
              <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 scale-90 whitespace-nowrap rounded-xl border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-bold text-foreground opacity-0 shadow-xl backdrop-blur-md transition-all duration-200 group-hover:-translate-y-2 group-hover:scale-100 group-hover:opacity-100 z-50">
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

      {!hasNetwork && (
        <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-dashed border-border bg-card/85 p-4 text-center backdrop-blur-xl z-20">
          <p className="text-sm font-black text-foreground">Your map is ready for its first connections.</p>
          <p className="mt-1 text-xs text-muted-foreground">Connect with founders or follow startups to populate the graph.</p>
        </div>
      )}
    </div>
  );
}
