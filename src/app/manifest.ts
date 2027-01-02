import type { MetadataRoute } from "next";

import { pwaConfig } from "@/config/pwa.config";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    lang: siteConfig.language,
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: pwaConfig.backgroundColor,
    theme_color: pwaConfig.themeColor.light,
    categories: ["education", "communication"],
    icons: [
      {
        src: pwaConfig.icon192,
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: pwaConfig.icon512,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: pwaConfig.iconMaskable512,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
