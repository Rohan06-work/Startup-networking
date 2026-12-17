import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { LogoCloud } from "@/components/marketing/LogoCloud";

const mockLimit = vi.fn();
const mockOrder = vi.fn(() => ({ limit: mockLimit }));
const mockEq = vi.fn(() => ({ order: mockOrder }));
const mockSelect = vi.fn(() => ({ eq: mockEq }));
const mockFrom = vi.fn(() => ({ select: mockSelect }));
const mockRemoveChannel = vi.fn();
const mockSubscribe = vi.fn();
const mockOn = vi.fn(() => ({ subscribe: mockSubscribe }));
const mockChannel = vi.fn(() => ({ on: mockOn }));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: mockFrom,
    channel: mockChannel,
    removeChannel: mockRemoveChannel,
  }),
}));

describe("LogoCloud", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSubscribe.mockReturnValue({});
    mockLimit.mockResolvedValue({ data: null, error: null });
  });

  it("renders a continuous marquee loop even with fewer than 4 startups", () => {
    const { container } = render(
      <LogoCloud
        startups={[
          {
            id: "s-1",
            name: "Nova Labs",
            slug: "nova-labs",
            tagline: null,
            stage: "Seed",
            industry: "AI",
            teamSize: 4,
            website: null,
            logoUrl: null,
            createdAt: "2026-09-01T00:00:00Z",
          },
        ]}
      />,
    );

    const marquee = container.querySelector(".animate-marquee-left");
    expect(marquee).not.toBeNull();
    expect(screen.getAllByText("Nova Labs").length).toBeGreaterThanOrEqual(2);
  });

  it("adds newly joined companies fetched from Supabase", async () => {
    mockLimit.mockResolvedValueOnce({
      data: [
        {
          id: "s-2",
          name: "Orbit AI",
          slug: "orbit-ai",
          tagline: null,
          stage: "Pre-seed",
          industry: "DevTools",
          team_size: 2,
          website: null,
          logo_url: null,
          created_at: "2026-12-17T00:00:00Z",
        },
        {
          id: "s-1",
          name: "Nova Labs",
          slug: "nova-labs",
          tagline: null,
          stage: "Seed",
          industry: "AI",
          team_size: 4,
          website: null,
          logo_url: null,
          created_at: "2026-09-01T00:00:00Z",
        },
      ],
      error: null,
    });

    render(
      <LogoCloud
        startups={[
          {
            id: "s-1",
            name: "Nova Labs",
            slug: "nova-labs",
            tagline: null,
            stage: "Seed",
            industry: "AI",
            teamSize: 4,
            website: null,
            logoUrl: null,
            createdAt: "2026-09-01T00:00:00Z",
          },
        ]}
      />,
    );

    await waitFor(() => {
      expect(screen.getAllByText("Orbit AI").length).toBeGreaterThan(0);
    });
    expect(mockChannel).toHaveBeenCalledWith("logo-cloud-live-startups");
  });
});
