import { describe, expect, it } from "vitest";
import { getShareUrl } from "@/lib/share";

describe("getShareUrl", () => {
  it("builds an absolute share URL from an application path", () => {
    expect(getShareUrl("https://startupsync.example", "/startups/orbit")).toBe(
      "https://startupsync.example/startups/orbit"
    );
  });
});
