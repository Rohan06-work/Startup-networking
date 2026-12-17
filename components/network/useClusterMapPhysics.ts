"use client";

import { useRef, useState, useEffect } from "react";
import { PositionedNode, ClusterEdge } from "./cluster-map-types";

interface UseClusterMapPhysicsProps {
  nodes: PositionedNode[];
  edges: ClusterEdge[];
  nodeById: Map<string, PositionedNode>;
  scale: number;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function useClusterMapPhysics({
  nodes,
  edges,
  nodeById,
  scale,
  containerRef,
}: UseClusterMapPhysicsProps) {
  const positionsRef = useRef<Record<string, { x: number; y: number }>>({});
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  const [kAttract, setKAttract] = useState(0.02);
  const [kGravity, setKGravity] = useState(0.012);
  const [showParticles, setShowParticles] = useState(true);
  const [freezePhysics, setFreezePhysics] = useState(false);
  const [lockedNodes, setLockedNodes] = useState<Record<string, boolean>>({});

  const handlePointerDown = (nodeId: string, event: React.PointerEvent) => {
    event.preventDefault();
    setDraggedNodeId(nodeId);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (nodeId: string, event: React.PointerEvent) => {
    if (draggedNodeId !== nodeId || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();

    const dx = (event.clientX - rect.left) / scale;
    const dy = (event.clientY - rect.top) / scale;

    const unscaledWidth = rect.width / scale;
    const unscaledHeight = rect.height / scale;

    const x = Math.max(3, Math.min(97, (dx / unscaledWidth) * 100));
    const y = Math.max(3, Math.min(97, (dy / unscaledHeight) * 100));

    positionsRef.current[nodeId] = { x, y };

    const nodeEl = document.getElementById(`node-container-${nodeId}`);
    if (nodeEl) {
      nodeEl.style.left = `${x}%`;
      nodeEl.style.top = `${y}%`;
    }

    edges.forEach((edge) => {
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

  // Synchronize coordinates when positionedNodes changes
  useEffect(() => {
    nodes.forEach((node) => {
      positionsRef.current[node.id] = { x: node.x, y: node.y };
    });
  }, [nodes]);

  useEffect(() => {
    if (freezePhysics) return;

    let animFrameId: number;
    const velocities: Record<string, { vx: number; vy: number }> = {};

    nodes.forEach((n) => {
      velocities[n.id] = { vx: 0, vy: 0 };
    });

    const runPhysicsFrame = () => {
      const keys = Object.keys(positionsRef.current);
      if (keys.length === 0) {
        animFrameId = requestAnimationFrame(runPhysicsFrame);
        return;
      }

      const kRepel = 18.0;
      const friction = 0.75;
      const maxSpeed = 2.5;

      const forces: Record<string, { fx: number; fy: number }> = {};
      keys.forEach((id) => {
        forces[id] = { fx: 0, fy: 0 };
      });

      for (let i = 0; i < keys.length; i++) {
        const idA = keys[i];
        const posA = positionsRef.current[idA];
        if (!posA) continue;
        const nodeA = nodeById.get(idA);
        if (!nodeA) continue;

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

          const minDist = rA + rB + 2.5;
          if (dist < minDist) {
            const overlap = minDist - dist;
            const push = overlap * 0.45;
            forces[idA].fx += (dx / dist) * push;
            forces[idA].fy += (dy / dist) * push;
            forces[idB].fx -= (dx / dist) * push;
            forces[idB].fy -= (dy / dist) * push;
          } else if (dist < 45) {
            const force = kRepel / (distSq + 2.0);
            forces[idA].fx += (dx / dist) * force;
            forces[idA].fy += (dy / dist) * force;
            forces[idB].fx -= (dx / dist) * force;
            forces[idB].fy -= (dy / dist) * force;
          }
        }
      }

      edges.forEach((edge) => {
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

      keys.forEach((id) => {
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

        const vel = velocities[id] || { vx: 0, vy: 0 };
        vel.vx = (vel.vx + forces[id].fx) * friction;
        vel.vy = (vel.vy + forces[id].fy) * friction;

        vel.vx = Math.max(-maxSpeed, Math.min(maxSpeed, vel.vx));
        vel.vy = Math.max(-maxSpeed, Math.min(maxSpeed, vel.vy));
        velocities[id] = vel;

        const nextX = Math.max(6, Math.min(94, pos.x + vel.vx));
        const nextY = Math.max(6, Math.min(94, pos.y + vel.vy));
        positionsRef.current[id] = { x: nextX, y: nextY };

        const el = document.getElementById(`node-container-${id}`);
        if (el) {
          el.style.left = `${nextX}%`;
          el.style.top = `${nextY}%`;
        }
      });

      edges.forEach((edge) => {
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

  return {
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
  };
}
