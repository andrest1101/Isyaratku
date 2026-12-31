import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { textToSignContent } from "@/content/id/text-to-sign";
import { validateSiteContent } from "@/content/validate";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";
import { TextToSignStudio } from "@/features/text-to-sign/ui/text-to-sign-studio";

validateSiteContent();

export const metadata: Metadata = {
  title: `${textToSignContent.page.metaTitle} | ${siteConfig.name}`,
  description: textToSignContent.page.metaDescription,
  alternates: { canonical: "/text-to-sign" },
};

export default function TextToSignPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <TextToSignStudio />
      </main>
      <SiteFooter />
    </>
  );
}
