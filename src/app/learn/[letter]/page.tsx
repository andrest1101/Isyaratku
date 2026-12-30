import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { lettersContent, getLetterBySlug } from "@/content/id/letters";
import { learnContent } from "@/content/id/learn";
import { validateSiteContent } from "@/content/validate";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";
import { LessonPlayer } from "@/features/learn/ui/lesson-player";
import { formatCopy } from "@/lib/format";

validateSiteContent();

export function generateStaticParams(): { letter: string }[] {
  return lettersContent.map((entry) => ({ letter: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ letter: string }>;
}): Promise<Metadata> {
  const { letter } = await params;
  const entry = getLetterBySlug(letter);
  if (!entry) {
    return {};
  }
  return {
    title: `${formatCopy(learnContent.lesson.metaTitle, { letter: entry.letter })} | ${siteConfig.name}`,
    description: formatCopy(learnContent.lesson.metaDescription, { letter: entry.letter }),
    alternates: { canonical: `/learn/${entry.slug}` },
  };
}

export default async function LessonPage({ params }: { params: Promise<{ letter: string }> }) {
  const { letter } = await params;
  const entry = getLetterBySlug(letter);
  if (!entry) {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <LessonPlayer letter={entry} letters={lettersContent} />
      </main>
      <SiteFooter />
    </>
  );
}
