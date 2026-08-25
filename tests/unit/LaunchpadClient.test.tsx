import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LaunchpadClient } from "@/components/startups/LaunchpadClient";
import { createLaunch } from "@/lib/actions/launch.actions";

vi.mock("@/lib/actions/launch.actions", () => ({
  createLaunch: vi.fn(),
}));

vi.mock("@/components/startups/LaunchCard", () => ({
  LaunchCard: ({ launch, rank }: { launch: { title: string }; rank: number }) => (
    <article data-testid="launch-card">{`${rank}. ${launch.title}`}</article>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

const launches = [
  { id: "older", title: "Older launch", votes_count: 8, trending_score: 10, created_at: "2026-01-01" },
  { id: "newer", title: "Newer launch", votes_count: 3, trending_score: 20, created_at: "2026-02-01" },
];

const ownedStartups = [{ id: "startup-1", name: "Orbit", stage: "seed" }];

describe("LaunchpadClient", () => {
  beforeEach(() => {
    vi.mocked(createLaunch).mockReset();
    vi.mocked(createLaunch).mockResolvedValue({ data: { id: "launch-1" }, error: null });
  });

  it("offers a labelled, selected sort control and updates launch order", () => {
    render(<LaunchpadClient initialLaunches={launches} ownedStartups={ownedStartups} currentUserId="user-1" />);

    expect(screen.getByRole("button", { name: /^Trending/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByTestId("launch-card")[0]).toHaveTextContent("Newer launch");

    fireEvent.click(screen.getByRole("button", { name: /^Newest/ }));

    expect(screen.getByRole("button", { name: /^Newest/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByTestId("launch-card")[0]).toHaveTextContent("Newer launch");
  });

  it("opens an accessible launch dialog with connected form labels", () => {
    render(<LaunchpadClient initialLaunches={launches} ownedStartups={ownedStartups} currentUserId="user-1" />);

    fireEvent.click(screen.getByRole("button", { name: /launch my startup/i }));

    expect(screen.getByRole("dialog", { name: "Launch your startup" })).toBeVisible();
    expect(screen.getByLabelText("Launch title")).toBeRequired();
    expect(screen.getByLabelText("Product URL")).toHaveAttribute("type", "url");
  });

  it("announces a failed launch submission without losing form context", async () => {
    vi.mocked(createLaunch).mockResolvedValueOnce({ data: null, error: "We could not publish this launch." });
    render(<LaunchpadClient initialLaunches={launches} ownedStartups={ownedStartups} currentUserId="user-1" />);

    fireEvent.click(screen.getByRole("button", { name: /launch my startup/i }));
    fireEvent.change(screen.getByLabelText("Launch title"), { target: { value: "Orbit v1" } });
    fireEvent.change(screen.getByLabelText("Tagline"), { target: { value: "Workflows for founding teams" } });
    fireEvent.change(screen.getByLabelText("Product URL"), { target: { value: "https://orbit.example" } });
    fireEvent.submit(screen.getByRole("button", { name: /publish launch/i }).closest("form")!);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("We could not publish this launch.");
    });
    expect(screen.getByLabelText("Launch title")).toHaveValue("Orbit v1");
  });
});
