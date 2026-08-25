import { describe, expect, it } from "vitest";
import { isRouteActive } from "@/lib/navigation/experience";

describe("navigation experience", () => {
  it("keeps a section active on its detail pages", () => {
    expect(isRouteActive("/jobs/role-123", "/jobs")).toBe(true);
    expect(isRouteActive("/founders/jane", "/founders")).toBe(true);
  });

  it("does not mark similarly prefixed routes as active", () => {
    expect(isRouteActive("/jobs-board", "/jobs")).toBe(false);
    expect(isRouteActive("/pricing", "/jobs")).toBe(false);
  });
});
