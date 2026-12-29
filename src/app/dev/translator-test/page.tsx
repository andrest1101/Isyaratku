import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { translatorTestContent } from "@/content/id/translator-test";

import { TranslatorTestWorkspace } from "./translator-test-workspace";

export const metadata: Metadata = {
  title: `${translatorTestContent.page.title} — ${siteConfig.name}`,
  description: translatorTestContent.page.description,
  robots: { index: false, follow: false, noarchive: true },
};

export default function TranslatorTestPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <TranslatorTestWorkspace />;
}
