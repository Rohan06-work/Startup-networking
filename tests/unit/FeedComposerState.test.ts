import { describe, expect, it } from "vitest";
import { getInitialFeedComposerOpen } from "@/lib/feed/composer-state";

describe("getInitialFeedComposerOpen", () => {
  it("keeps the feed focused on updates until a user asks to compose", () => {
    expect(getInitialFeedComposerOpen(null)).toBe(false);
    expect(getInitialFeedComposerOpen(undefined)).toBe(false);
  });

  it("opens the composer from an explicit compose shortcut", () => {
    expect(getInitialFeedComposerOpen("true")).toBe(true);
    expect(getInitialFeedComposerOpen("false")).toBe(false);
  });
});
