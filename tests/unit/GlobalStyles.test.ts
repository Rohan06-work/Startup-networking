import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("global contrast guardrails", () => {
  const styles = readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8");

  it("does not globally override Tailwind white text utilities", () => {
    expect(styles).not.toContain(".light .text-white");
    expect(styles).not.toMatch(/\.text-white\s*,\s*\.light \.text-white/);
  });
});
