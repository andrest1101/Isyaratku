import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { learnContent } from "@/content/id/learn";
import { validateSiteContent } from "@/content/validate";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";
import { LearnPath } from "@/features/learn/ui/learn-path";

validateSiteContent();

export const metadata: Metadata = {
  title: `${learnContent.page.metaTitle} | ${siteConfig.name}`,
  description: learnContent.page.metaDescription,
  alternates: { canonical: "/learn" },
};

export default function LearnPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <LearnPath />
      </main>
      <SiteFooter />
    </>
  );
}
