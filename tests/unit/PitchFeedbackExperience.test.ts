import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("pitch feedback experience", () => {
  const component = readFileSync(resolve(process.cwd(), "components/startups/PitchFeedbackPanel.tsx"), "utf8");

  it("gives founders a decision-ready investment snapshot", () => {
    expect(component).toContain("Investment snapshot");
    expect(component).toContain("Local evidence review");
    expect(component).toContain("Next best move");
    expect(component).toContain("Axis focus");
    expect(component).toContain("Positioning scenarios");
  });
});
