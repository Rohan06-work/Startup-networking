import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StartupSync",
    short_name: "StartupSync",
    description:
      "Real-time startup network for founders, builders, jobs, and ecosystem momentum.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1020",
    theme_color: "#6366f1",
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
