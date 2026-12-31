import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { conversationContent } from "@/content/id/conversation";
import { validateSiteContent } from "@/content/validate";
import { ConversationRoom } from "@/features/conversation/ui/conversation-room";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";

validateSiteContent();

export const metadata: Metadata = {
  title: `${conversationContent.page.metaTitle} | ${siteConfig.name}`,
  description: conversationContent.page.metaDescription,
  alternates: { canonical: "/conversation" },
};

export default function ConversationPage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <ConversationRoom />
      </main>
      <SiteFooter />
    </>
  );
}
