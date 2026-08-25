"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { getShareUrl } from "@/lib/share";

interface ShareButtonProps {
  title: string;
  path: string;
  label: string;
  className?: string;
}

export function ShareButton({ title, path, label, className = "" }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = getShareUrl(window.location.origin, path);

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // A cancelled native share should leave the page unchanged.
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access may be unavailable in an embedded or insecure context.
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className={className}
      aria-label={copied ? "Link copied" : label}
      title={copied ? "Link copied" : label}
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
      <span className="sr-only">{copied ? "Link copied" : label}</span>
    </button>
  );
}
