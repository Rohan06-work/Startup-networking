"use client";

import React from "react";
import { Plus, Settings, FileText } from "lucide-react";
import { Asset } from "@/src/domain/entities/Asset";

interface WorkspaceSidebarProps {
  assets: Asset[];
  activeAssetId: string | null;
  isCreating: boolean;
  onSelectAsset: (id: string) => void;
  onCreateNew: () => void;
  onOpenCustomTools: () => void;
}

export function WorkspaceSidebar({
  assets,
  activeAssetId,
  isCreating,
  onSelectAsset,
  onCreateNew,
  onOpenCustomTools,
}: WorkspaceSidebarProps) {
  return (
    <aside className="lg:col-span-4 flex flex-col gap-4">
      <button
        onClick={onCreateNew}
        className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-[0_12px_24px_-18px_rgba(37,99,235,0.75)] hover:bg-blue-700 transition-all w-full active:scale-95"
      >
        <Plus className="h-4.5 w-4.5" />
        Create New Document
      </button>

      <div className="premium-glass-card rounded-3xl p-4 flex-1 flex flex-col gap-2 max-h-[500px] overflow-y-auto">
        <div className="flex items-center justify-between px-2 pb-2 border-b border-border/40">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
            Saved Documents ({assets.length})
          </p>
          <button
            onClick={onOpenCustomTools}
            className="text-[9px] font-black uppercase text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1"
          >
            <Settings className="h-3 w-3" /> Custom Tools
          </button>
        </div>

        <div className="space-y-1.5 mt-2 flex-1">
          {assets.map((asset) => {
            const isActive = asset.id === activeAssetId && !isCreating;
            return (
              <button
                key={asset.id}
                onClick={() => onSelectAsset(asset.id)}
                className={`w-full flex items-start gap-3 p-3.5 rounded-2xl border transition-all text-left group ${
                  isActive
                    ? "border-blue-500/20 bg-blue-600/10 text-blue-700 dark:text-blue-400 font-bold shadow-sm"
                    : "border-transparent bg-transparent hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileText
                  className={`h-5 w-5 shrink-0 mt-0.5 ${
                    isActive ? "text-blue-600 dark:text-blue-400" : "text-zinc-400 group-hover:text-zinc-650"
                  }`}
                />
                <div className="min-w-0">
                  <p className={`text-sm truncate leading-tight ${isActive ? "font-bold" : "font-semibold"}`}>
                    {asset.title}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1 capitalize font-bold">
                    {asset.tool} • {new Date(asset.created_at).toLocaleDateString()}
                  </p>
                </div>
              </button>
            );
          })}

          {assets.length === 0 && (
            <div className="py-8 text-center text-xs text-muted-foreground font-semibold">
              No documents generated yet.
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
