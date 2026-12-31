import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { gameContent } from "@/content/id/game";
import { lettersContent } from "@/content/id/letters";
import { validateSiteContent } from "@/content/validate";
import { GuessGame } from "@/features/game/ui/guess-game";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";

validateSiteContent();

export const metadata: Metadata = {
  title: `${gameContent.page.metaTitle} | ${siteConfig.name}`,
  description: gameContent.page.metaDescription,
  alternates: { canonical: "/game" },
};

export default function GamePage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <GuessGame letters={lettersContent} />
      </main>
      <SiteFooter />
    </>
  );
}
