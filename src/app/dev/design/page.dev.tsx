import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { designContent } from "@/content/id/design";

import { DesignShowcase } from "./design-showcase";

export const metadata: Metadata = {
  title: `${designContent.header.label} — ${siteConfig.name}`,
  description: designContent.hero.intro,
  robots: {
    index: false,
    follow: false,
  },
};

export default function DevDesignPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <DesignShowcase />;
}
