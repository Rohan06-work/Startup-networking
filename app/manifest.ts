import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StartupSync",
    short_name: "StartupSync",
    description:
      "A modern startup network for founders, builders, startup discovery, and hiring.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f5ee",
    theme_color: "#2563eb",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
