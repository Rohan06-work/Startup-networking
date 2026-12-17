import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  CustomAvatarPicker,
  buildCustomAvatarUrl,
} from "@/components/settings/CustomAvatarPicker";

describe("CustomAvatarPicker", () => {
  it("builds local SVG emblem and DiceBear custom avatar URLs", () => {
    const emblem = buildCustomAvatarUrl("monogram", "Rohan Kaushik", "indigo", "RK");
    expect(emblem.startsWith("data:image/svg+xml;base64,")).toBe(true);

    const bot = buildCustomAvatarUrl("bottts-neutral", "rohan", "emerald", "Rohan");
    expect(bot).toBe(
      "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=rohan&backgroundColor=059669",
    );
  });

  it("lets users pick quick presets, customize studio options, and apply a custom URL", () => {
    const onSelect = vi.fn();

    render(
      <CustomAvatarPicker
        currentUrl=""
        displayName="Rohan Kaushik"
        username="rohan"
        onSelect={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /use emblem avatar/i }));
    expect(onSelect).toHaveBeenCalledWith(expect.stringContaining("data:image/svg+xml;base64,"));

    fireEvent.click(screen.getByRole("button", { name: /customize avatar/i }));
    fireEvent.click(screen.getByRole("button", { name: "Pixel" }));
    fireEvent.click(screen.getByRole("button", { name: "Emerald backdrop" }));
    fireEvent.change(screen.getByLabelText("Avatar seed"), { target: { value: "shipper" } });
    fireEvent.click(screen.getByRole("button", { name: /use avatar/i }));

    expect(onSelect).toHaveBeenLastCalledWith(
      "https://api.dicebear.com/9.x/pixel-art/svg?seed=shipper&backgroundColor=059669",
    );

    fireEvent.change(screen.getByLabelText("Custom avatar URL"), {
      target: { value: "avatars.githubusercontent.com/u/1?v=4" },
    });
    fireEvent.click(screen.getByRole("button", { name: /apply url/i }));
    expect(onSelect).toHaveBeenLastCalledWith("https://avatars.githubusercontent.com/u/1?v=4");
  });
});
