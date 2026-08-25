import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("shared UI foundation", () => {
  const styles = readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8");
  const card = readFileSync(resolve(process.cwd(), "components/ui/card.tsx"), "utf8");

  it("provides reusable responsive page-shell primitives", () => {
    expect(styles).toContain(".page-shell");
    expect(styles).toContain(".page-content");
    expect(styles).toContain(".page-header");
  });

  it("keeps cards discoverable and keyboard-focusable", () => {
    expect(card).toContain("group/card");
    expect(card).toContain("focus-within:border-primary/35");
  });
});
