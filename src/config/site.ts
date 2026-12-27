import { defaultSignSystem } from "@/config/sign-systems";
import { siteContent } from "@/content/id/site";

const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const siteConfig = {
  name: siteContent.name,
  tagline: siteContent.tagline,
  description: siteContent.description,
  url: configuredUrl && configuredUrl.length > 0 ? configuredUrl : siteContent.url,
  locale: siteContent.locale,
  language: "id",
  signSystem: defaultSignSystem,
  home: siteContent.home,
} as const;
