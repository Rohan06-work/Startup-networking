"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Building2,
  Filter,
  Link2,
  Loader2,
  Lock,
  MessageCircle,
  Search,
  Sparkles,
  Unlock,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { Avatar } from "@/components/shared/Avatar";
import { motion } from "framer-motion";
import {
  ClusterNode,
  PositionedNode,
  nodeTone,
  getCompatibilityData,
} from "./cluster-map-types";

interface ClusterMapDetailAsideProps {
  selectedNode: PositionedNode | undefined;
  meNode: ClusterNode | undefined;
  meLabel: string;
  connectionsCount: number;
  visibleFounders: number;
  visibleStartups: number;
  lockedNodes: Record<string, boolean>;
  onToggleLock: (id: string) => void;
  actionLoading: string | null;
  onMessage: (profileId: string) => void;
  query: string;
  onQueryChange: (q: string) => void;
  listNodes: PositionedNode[];
  activeNodeId: string;
  onSelectNode: (id: string) => void;
}

export function ClusterMapDetailAside({
  selectedNode,
  meNode,
  meLabel,
  connectionsCount,
  visibleFounders,
  visibleStartups,
  lockedNodes,
  onToggleLock,
  actionLoading,
  onMessage,
  query,
  onQueryChange,
  listNodes,
  activeNodeId,
  onSelectNode,
}: ClusterMapDetailAsideProps) {
  const compatData = selectedNode
    ? getCompatibilityData(selectedNode.id, meNode?.id)
    : null;

  return (
    <aside className="space-y-4">
      <motion.div
        key={selectedNode?.id || "empty"}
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
            <Avatar
              src={selectedNode?.avatarUrl}
              name={selectedNode?.label || ""}
              size="lg"
              className="border-4 border-white/50 shadow-xl dark:border-white/10"
            />
          </div>

          <div className="flex items-center gap-2 justify-center flex-wrap">
            <h2 className="font-display text-xl font-black tracking-tight text-slate-800 dark:text-zinc-100">
              {selectedNode?.label ?? meLabel}
            </h2>
            {selectedNode && (
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest shadow-inner",
                  nodeTone(selectedNode.type).panel
                )}
              >
                {selectedNode.type === "me" ? "You" : selectedNode.type}
              </span>
            )}
          </div>
          {selectedNode?.subtitle && (
            <p className="mt-1 text-xs font-bold text-slate-500 dark:text-zinc-400">
              {selectedNode.subtitle}
            </p>
          )}
        </div>

        {/* Compatibility Breakdown (If connection) */}
        {selectedNode && selectedNode.type !== "me" && compatData && (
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
                animate={{ width: `${compatData.score}%` }}
                transition={{ delay: 0.3, duration: 0.8, type: "spring" }}
                className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 rounded-full relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] animate-[translateX_2s_linear_infinite] w-[200%]" />
              </motion.div>
            </div>
            <div className="space-y-1.5 relative z-10">
              <div className="text-[11px] font-bold text-slate-700 dark:text-zinc-200 flex gap-1.5 leading-relaxed">
                <span>🚀</span>
                <span>
                  {compatData.breakdown[0]}:{" "}
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">
                    {compatData.breakdown[1]}
                  </span>
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {selectedNode?.meta && (
          <p className="text-xs text-muted-foreground leading-relaxed text-center mb-5 italic">
            "{selectedNode.meta}"
          </p>
        )}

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
              <button
                type="button"
                onClick={() => onToggleLock(selectedNode.id)}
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

            {selectedNode.type === "founder" && (
              <button
                onClick={() => onMessage(selectedNode.id.replace("founder:", ""))}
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
            onChange={(event) => onQueryChange(event.target.value)}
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
                  onClick={() => onSelectNode(node.id)}
                  onMouseEnter={() => onSelectNode(node.id)}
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
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {node.subtitle || node.meta}
                    </span>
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
              <p className="mt-1 text-xs text-muted-foreground">
                Try a different search or switch the filter back to all.
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
