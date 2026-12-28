import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { cameraContent } from "@/content/id/camera";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";
import { CameraWorkspace } from "@/features/camera/ui/camera-workspace";

export const metadata: Metadata = {
  title: `${cameraContent.page.title} | ${siteConfig.name}`,
  description: cameraContent.page.note,
  alternates: { canonical: "/translator" },
};

export default function TranslatorPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <CameraWorkspace />
      </main>
      <SiteFooter />
    </>
  );
}
