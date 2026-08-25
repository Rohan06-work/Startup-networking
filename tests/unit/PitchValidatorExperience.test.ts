import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("pitch validator experience", () => {
  const page = readFileSync(resolve(process.cwd(), "app/(dashboard)/dashboard/pitch-validator/page.tsx"), "utf8");

  it("makes the local coaching mode and analysis outcomes visible", () => {
    expect(page).toContain("Private local analysis");
    expect(page).toContain("What the coach looks for");
    expect(page).toContain('role="tablist"');
  });
});
