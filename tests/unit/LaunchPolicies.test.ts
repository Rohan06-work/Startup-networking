import { describe, expect, it } from "vitest";
import {
  canViewVisibility,
  getProfileCompletion,
  shouldDeliverNotification,
} from "@/lib/launch/policies";

describe("launch policies", () => {
  it("allows public content for anonymous viewers", () => {
    expect(
      canViewVisibility({
        visibility: "public",
        viewerId: null,
        ownerId: "owner",
        isConnected: false,
      }),
    ).toBe(true);
  });

  it("keeps private content owner-only", () => {
    expect(
      canViewVisibility({
        visibility: "private",
        viewerId: "viewer",
        ownerId: "owner",
        isConnected: true,
      }),
    ).toBe(false);
    expect(
      canViewVisibility({
        visibility: "private",
        viewerId: "owner",
        ownerId: "owner",
        isConnected: false,
      }),
    ).toBe(true);
  });

  it("requires a connection for connections-only content", () => {
    expect(
      canViewVisibility({
        visibility: "connections",
        viewerId: "viewer",
        ownerId: "owner",
        isConnected: true,
      }),
    ).toBe(true);
    expect(
      canViewVisibility({
        visibility: "connections",
        viewerId: "viewer",
        ownerId: "owner",
        isConnected: false,
      }),
    ).toBe(false);
  });

  it("never suppresses mandatory account notifications", () => {
    expect(
      shouldDeliverNotification("security", {
        messages: false,
        connections: false,
        jobs: false,
        events: false,
        matches: false,
        product_updates: false,
      }),
    ).toBe(true);
    expect(
      shouldDeliverNotification("billing", {
        messages: false,
        connections: false,
        jobs: false,
        events: false,
        matches: false,
        product_updates: false,
      }),
    ).toBe(true);
  });

  it("honors optional notification preferences", () => {
    expect(
      shouldDeliverNotification("matches", {
        messages: true,
        connections: true,
        jobs: true,
        events: true,
        matches: false,
        product_updates: true,
      }),
    ).toBe(false);
  });

  it("calculates profile completion without making optional fields blocking", () => {
    const completion = getProfileCompletion({
      role: "founder",
      onboarding_goal: "founder_co",
      bio: null,
      location: null,
      avatar_url: null,
      linkedin_url: null,
      github_url: null,
      website: null,
      tagsCount: 0,
      startupCount: 0,
    });

    expect(completion.requiredComplete).toBe(true);
    expect(completion.percent).toBeGreaterThan(0);
    expect(completion.missing).toContain("Add a short bio");
  });
});
