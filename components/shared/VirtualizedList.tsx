"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback, type ReactNode } from "react";

export interface VirtualizedListProps<T> {
  items: T[];
  itemHeight: number; // Height of each row in pixels
  containerHeight: number; // Height of the scroll container in pixels
  renderItem: (item: T, index: number) => ReactNode;
  overscan?: number; // Number of items to render above/below viewport (default 3)
  className?: string;
  getKey?: (item: T, index: number) => string | number;
}

export function VirtualizedList<T>({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  overscan = 3,
  className = "",
  getKey,
}: VirtualizedListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const latestScrollTopRef = useRef(0);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    latestScrollTopRef.current = e.currentTarget.scrollTop;
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      setScrollTop(latestScrollTopRef.current);
    });
  }, []);

  const totalHeight = items.length * itemHeight;

  const { startIndex, endIndex } = useMemo(() => {
    if (items.length === 0) return { startIndex: 0, endIndex: -1 };
    const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    const end = Math.min(items.length - 1, start + visibleCount + overscan * 2);
    return { startIndex: start, endIndex: end };
  }, [scrollTop, itemHeight, containerHeight, overscan, items.length]);

  const visibleItems = useMemo(() => {
    if (endIndex < startIndex) return null;
    return items.slice(startIndex, endIndex + 1).map((item, sliceIdx) => {
      const actualIndex = startIndex + sliceIdx;
      const key = getKey ? getKey(item, actualIndex) : (item as any)?.id ?? actualIndex;
      const topOffset = actualIndex * itemHeight;

      return (
        <div
          key={key}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: `${itemHeight}px`,
            transform: `translate3d(0, ${topOffset}px, 0)`,
          }}
        >
          {renderItem(item, actualIndex)}
        </div>
      );
    });
  }, [items, startIndex, endIndex, itemHeight, renderItem, getKey]);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        height: `${containerHeight}px`,
        overflowY: "auto",
        position: "relative",
        contain: "strict",
      }}
      className={className}
    >
      <div style={{ height: `${totalHeight}px`, width: "100%", position: "relative" }}>
        {visibleItems}
      </div>
    </div>
  );
}
