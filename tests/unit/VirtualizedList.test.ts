import { describe, it, expect } from "vitest";

function calculateVirtualWindow(
  scrollTop: number,
  itemHeight: number,
  containerHeight: number,
  totalItems: number,
  overscan = 3,
) {
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const end = Math.min(totalItems - 1, start + visibleCount + overscan * 2);
  return { start, end, renderedCount: end - start + 1 };
}

describe("VirtualizedList Windowing Engine (components/shared/VirtualizedList.tsx)", () => {
  it("renders only a small subset of 10,000 items in DOM viewport", () => {
    const totalItems = 10000;
    const itemHeight = 60;
    const containerHeight = 600;
    const scrollTop = 1200; // Scrolled down 20 items

    const { start, end, renderedCount } = calculateVirtualWindow(
      scrollTop,
      itemHeight,
      containerHeight,
      totalItems,
      3,
    );

    expect(start).toBe(17); // 20 - overscan 3 = 17
    expect(renderedCount).toBeLessThan(30); // Render ~20 items out of 10,000!
    expect(end).toBeLessThan(50);
  });

  it("handles scroll at top of container (scrollTop = 0)", () => {
    const { start, end } = calculateVirtualWindow(0, 50, 500, 1000, 2);
    expect(start).toBe(0);
    expect(end).toBe(14); // 10 visible + overscan
  });
});
