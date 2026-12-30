import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { settingsContent } from "@/content/id/settings";
import { validateSiteContent } from "@/content/validate";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";
import { SettingsPanel } from "@/features/settings/ui/settings-panel";

validateSiteContent();

export const metadata: Metadata = {
  title: `${settingsContent.page.metaTitle} | ${siteConfig.name}`,
  description: settingsContent.page.metaDescription,
  alternates: { canonical: "/settings" },
};

export default function SettingsPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <SettingsPanel />
      </main>
      <SiteFooter />
    </>
  );
}
