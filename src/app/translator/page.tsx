import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { translatorContent } from "@/content/id/translator";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";
import { TranslatorWorkspace } from "@/features/translator/ui/translator-workspace";

export const metadata: Metadata = {
  title: `${translatorContent.page.title} | ${siteConfig.name}`,
  description: translatorContent.page.note,
  alternates: { canonical: "/translator" },
};

export default function TranslatorPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <TranslatorWorkspace />
      </main>
      <SiteFooter />
    </>
  );
}
