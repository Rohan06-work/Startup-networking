import { describe, expect, it } from "vitest";
import {
  getAppliedJobFilterCount,
  getJobResultsLabel,
} from "@/lib/jobs/experience";

describe("job discovery experience", () => {
  it("uses compact, human result labels", () => {
    expect(getJobResultsLabel(1)).toBe("1 role");
    expect(getJobResultsLabel(24)).toBe("24 roles");
  });

  it("counts only meaningful refinement controls", () => {
    expect(
      getAppliedJobFilterCount({
        is_remote: true,
        type: "full-time",
        location: "",
        salary_min: 0,
        equity_min: 0,
        stage: "",
        skills: [],
      }),
    ).toBe(2);
  });
});
