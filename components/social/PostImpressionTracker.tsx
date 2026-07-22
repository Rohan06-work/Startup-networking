"use client";

import { useEffect, useRef } from "react";
import { recordPostViewAction } from "@/lib/actions/post-analytics.actions";

export function PostImpressionTracker({ postId }: { postId: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const recordedRef = useRef(false);

  useEffect(() => {
    if (recordedRef.current || !postId) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !recordedRef.current) {
          recordedRef.current = true;
          recordPostViewAction(postId).catch(() => {});
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [postId]);

  return <div ref={containerRef} className="h-0 w-0 opacity-0 pointer-events-none" />;
}
