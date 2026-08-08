import { describe, expect, it } from "vitest";
import { filterVentures } from "@/components/startups/VenturePortfolio";

const ventures = [
  {
    id: "orbit",
    name: "Orbit Labs",
    tagline: "Collaboration software for distributed product teams.",
    description: null,
    logoUrl: null,
    stage: "seed",
    industry: "Developer tools",
    memberCount: 4,
    openJobsCount: 2,
  },
  {
    id: "mosaic",
    name: "Mosaic Health",
    tagline: "Care navigation for growing teams.",
    description: null,
    logoUrl: null,
    stage: "idea",
    industry: "Healthtech",
    memberCount: 1,
    openJobsCount: 0,
  },
];

describe("filterVentures", () => {
  it("returns only ventures at the selected stage", () => {
    expect(filterVentures(ventures, "", "seed").map((venture) => venture.id)).toEqual(["orbit"]);
  });

  it("matches a founder's search across venture details", () => {
    expect(filterVentures(ventures, "health", "all").map((venture) => venture.id)).toEqual(["mosaic"]);
  });
});
