import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { collectorContent } from "@/content/id/collector";

import { CollectionWorkspace } from "./collection-workspace";

export const metadata: Metadata = {
  title: `Koleksi landmark — ${siteConfig.name}`,
  description: collectorContent.page.intro,
  robots: { index: false, follow: false, noarchive: true },
};

export default function CollectPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <CollectionWorkspace />;
}
