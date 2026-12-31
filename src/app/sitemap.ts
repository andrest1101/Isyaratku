import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { lettersContent } from "@/content/id/letters";

const STATIC_PATHS = [
  "/",
  "/translator",
  "/learn",
  "/dictionary",
  "/emergency",
  "/text-to-sign",
  "/conversation",
  "/game",
  "/guide",
  "/about",
  "/privacy",
  "/settings",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.metadataBase;
  const lastModified = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: new URL(path, base).toString(),
    lastModified,
    changeFrequency: path === "/" ? "monthly" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
  const letterEntries: MetadataRoute.Sitemap = lettersContent.flatMap((entry) => [
    {
      url: new URL(`/learn/${entry.slug}`, base).toString(),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    },
    {
      url: new URL(`/dictionary/${entry.slug}`, base).toString(),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    },
  ]);
  return [...staticEntries, ...letterEntries];
}
