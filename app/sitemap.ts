import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://startupsync.app";

const staticRoutes = [
  "",
  "/about",
  "/contact",
  "/pricing",
  "/features",
  "/startups",
  "/founders",
  "/jobs",
  "/blog",
  "/privacy",
  "/terms",
  "/cookies",
  "/community",
  "/events",
  "/docs",
  "/changelog",
  "/careers",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return staticRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
