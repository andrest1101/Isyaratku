import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { emergencyContent } from "@/content/id/emergency";
import { validateSiteContent } from "@/content/validate";
import { EmergencyBoard } from "@/features/emergency/ui/emergency-board";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";

validateSiteContent();

export const metadata: Metadata = {
  title: `${emergencyContent.page.metaTitle} | ${siteConfig.name}`,
  description: emergencyContent.page.metaDescription,
  alternates: { canonical: "/emergency" },
};

export default function EmergencyPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <EmergencyBoard />
      </main>
      <SiteFooter />
    </>
  );
}
