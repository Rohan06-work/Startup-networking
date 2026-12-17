"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Edit3, DollarSign, Briefcase, Share2, FileText, Check, Flag } from "lucide-react";

interface StartupHeaderMenuProps {
  startupId: string;
  startupName: string;
  isOwner: boolean;
  onRequestDeckAccess?: () => void;
}

export function StartupHeaderMenu({
  startupId,
  startupName,
  isOwner,
  onRequestDeckAccess,
}: StartupHeaderMenuProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setShowMenu((prev) => !prev)}
        aria-label="Startup Options Menu"
        className="p-2.5 rounded-full bg-card/80 dark:bg-card/80 hover:bg-card/80 dark:bg-zinc-900 text-foreground backdrop-blur-md border border-white/10 shadow-lg transition-all active:scale-95"
      >
        <MoreHorizontal className="h-4.5 w-4.5" />
      </button>

      {showMenu && (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border/80 bg-card/95 p-1.5 shadow-2xl backdrop-blur-2xl z-50 text-left animate-in fade-in-50 zoom-in-95 duration-150">
          {isOwner ? (
            <>
              <Link
                href={`/dashboard/startups/${startupId}/edit`}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors"
              >
                <Edit3 className="h-4 w-4 text-blue-500" />
                <span>Edit Startup Details</span>
              </Link>
              <Link
                href={`/dashboard/startups/${startupId}/jobs/new`}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors"
              >
                <Briefcase className="h-4 w-4 text-emerald-500" />
                <span>Post Open Role</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowMenu(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors"
              >
                <DollarSign className="h-4 w-4 text-purple-500" />
                <span>Update Revenue & MRR</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowMenu(false);
                onRequestDeckAccess?.();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors"
            >
              <FileText className="h-4 w-4 text-indigo-500" />
              <span>Request Investor Access</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors border-t border-border/40 mt-1 pt-2"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4 text-amber-500" />}
            <span>{copied ? "Link Copied!" : "Share Startup Link"}</span>
          </button>

          {!isOwner && (
            <button
              type="button"
              onClick={() => setShowMenu(false)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors border-t border-border/40 mt-1 pt-2"
            >
              <Flag className="h-4 w-4 text-rose-500" />
              <span>Report Startup</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
