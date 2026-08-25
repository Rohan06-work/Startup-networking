import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const readProjectFile = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");

describe("marketing metadata and motion", () => {
  it("uses the dynamic social image routes that Next serves", () => {
    const page = readProjectFile("app/(marketing)/page.tsx");

    expect(page).toContain('url: "/opengraph-image"');
    expect(page).toContain('images: ["/twitter-image"]');
    expect(page).not.toMatch(/(?:opengraph|twitter)-image\.png/);
  });

  it("declares an Apple touch icon that the app serves", () => {
    const layout = readProjectFile("app/layout.tsx");
    const appleIconRoute = readProjectFile("app/apple-touch-icon.png/route.tsx");

    expect(layout).toContain('apple: "/apple-touch-icon.png"');
    expect(appleIconRoute).toContain("new ImageResponse");
  });

  it("gives the workflow scroll target a non-static position", () => {
    const component = readProjectFile("components/marketing/WorkflowTimeline.tsx");

    expect(component).toContain('ref={containerRef} className="relative grid');
  });
});
