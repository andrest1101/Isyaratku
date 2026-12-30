import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { dictionaryContent } from "@/content/id/dictionary";
import { lettersContent } from "@/content/id/letters";
import { validateSiteContent } from "@/content/validate";
import { DictionaryExplorer } from "@/features/dictionary/ui/dictionary-explorer";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";

validateSiteContent();

export const metadata: Metadata = {
  title: `${dictionaryContent.page.metaTitle} | ${siteConfig.name}`,
  description: dictionaryContent.page.metaDescription,
  alternates: { canonical: "/dictionary" },
};

export default function DictionaryPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <DictionaryExplorer letters={lettersContent} />
      </main>
      <SiteFooter />
    </>
  );
}
