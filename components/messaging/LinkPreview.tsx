"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";

interface LinkPreviewProps {
  url: string;
}

export function LinkPreview({ url }: LinkPreviewProps) {
  const [metadata, setMetadata] = useState<{
    title: string;
    description: string;
    image?: string;
    domain: string;
  } | null>(null);

  useEffect(() => {
    try {
      const domain = new URL(url).hostname;
      setMetadata({
        title: `Explore ${domain}`,
        description: `Shared resource link: ${url}. Click to navigate to the external website.`,
        domain,
      });
    } catch (e) {
      // Invalid URL
    }
  }, [url]);

  if (!metadata) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 block max-w-sm overflow-hidden rounded-xl border border-border/80 bg-secondary/15 hover:bg-secondary/35 transition-all text-left animate-slide-up-fade"
    >
      <div className="p-3.5 space-y-1">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
          <span>{metadata.domain}</span>
          <ExternalLink className="h-3 w-3" />
        </div>
        <h4 className="text-xs font-bold text-foreground leading-tight">{metadata.title}</h4>
        <p className="text-[10px] text-muted-foreground/90 line-clamp-2 leading-relaxed">
          {metadata.description}
        </p>
      </div>
    </a>
  );
}
