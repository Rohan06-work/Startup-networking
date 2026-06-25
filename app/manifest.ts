import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StartupSync — Founder and Startup Network",
    short_name: "StartupSync",
    description:
      "Discover startups, meet trusted founders, find roles, and build useful startup relationships.",
    start_url: "/dashboard/feed",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#2563eb",
    orientation: "portrait-primary",
    categories: ["business", "social", "productivity"],
    icons: [
      {
        src: "/pwa-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/pwa-maskable.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
