import { defaultSignSystem } from "@/config/sign-systems";
import { siteContent } from "@/content/id/site";

const LOCAL_METADATA_BASE = "http://localhost:3000";

/**
 * URL publik situs belum final (PRD §14 butir 4). Nilai berasal dari
 * NEXT_PUBLIC_SITE_URL; jangan menulis domain di kode.
 */
export function resolveSiteUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();

  if (!trimmed) {
    return null;
  }

  try {
    const url = new URL(trimmed);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

const configuredUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export const siteConfig = {
  name: siteContent.name,
  tagline: siteContent.tagline,
  description: siteContent.description,
  url: configuredUrl,
  isUrlFinal: configuredUrl !== null,
  metadataBase: new URL(configuredUrl ?? LOCAL_METADATA_BASE),
  locale: siteContent.locale,
  language: "id",
  signSystem: defaultSignSystem,
  home: siteContent.home,
} as const;
