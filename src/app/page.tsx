import type { Metadata } from "next";

import { ScrollProgress } from "@/components/motion/scroll-progress";
import { siteConfig } from "@/config/site";
import { commonContent } from "@/content/id/common";
import { landingContent } from "@/content/id/landing";
import { validateSiteContent } from "@/content/validate";
import { EmergencyTeaser } from "@/features/landing/ui/emergency-teaser";
import { FaqSection } from "@/features/landing/ui/faq-section";
import { FeaturesBento } from "@/features/landing/ui/features-bento";
import { FinalCta } from "@/features/landing/ui/final-cta";
import { HeroSection } from "@/features/landing/ui/hero-section";
import { HowItWorks } from "@/features/landing/ui/how-it-works";
import { LearnPreview } from "@/features/landing/ui/learn-preview";
import { LetterMarquee } from "@/features/landing/ui/letter-marquee";
import { PrivacyPromise } from "@/features/landing/ui/privacy-promise";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";
import { SmoothScrollProvider } from "@/features/landing/ui/smooth-scroll";

validateSiteContent();

export const metadata: Metadata = {
  metadataBase: siteConfig.metadataBase,
  title: siteConfig.home.title,
  description: siteConfig.home.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.home.title,
    description: siteConfig.home.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.home.title,
    description: siteConfig.home.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: landingContent.og.imageAlt,
      },
    ],
  },
};

export default function Home() {
  return (
    <SmoothScrollProvider>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:inline-flex focus:min-h-12 focus:items-center focus:rounded-control focus:border-2 focus:border-ink focus:bg-signal focus:px-4 focus:text-on-signal"
      >
        {commonContent.skipToContent}
      </a>
      <ScrollProgress />
      <SiteHeader />
      <main id="konten" tabIndex={-1} className="overflow-x-clip outline-none">
        <HeroSection />
        <LetterMarquee />
        <HowItWorks />
        <FeaturesBento />
        <LearnPreview />
        <PrivacyPromise />
        <EmergencyTeaser />
        <FaqSection />
        <FinalCta />
      </main>
      <SiteFooter />
    </SmoothScrollProvider>
  );
}
