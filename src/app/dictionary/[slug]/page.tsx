import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { dictionaryContent } from "@/content/id/dictionary";
import { getLetterByLetter, getLetterBySlug, lettersContent } from "@/content/id/letters";
import { validateSiteContent } from "@/content/validate";
import { DictionaryDetail } from "@/features/dictionary/ui/dictionary-detail";
import { SiteFooter } from "@/features/landing/ui/site-footer";
import { SiteHeader } from "@/features/landing/ui/site-header";
import { formatCopy } from "@/lib/format";

validateSiteContent();

export function generateStaticParams(): { slug: string }[] {
  return lettersContent.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getLetterBySlug(slug);
  if (!entry) {
    return {};
  }
  return {
    title: `${formatCopy(dictionaryContent.detail.metaTitle, { letter: entry.letter })} | ${siteConfig.name}`,
    description: formatCopy(dictionaryContent.detail.metaDescription, {
      letter: entry.letter,
    }),
    alternates: { canonical: `/dictionary/${entry.slug}` },
  };
}

export default async function DictionaryLetterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getLetterBySlug(slug);
  if (!entry) {
    notFound();
  }

  const similar = (entry.similarTo ?? [])
    .map((letter) => getLetterByLetter(letter))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <SiteHeader />
      <main id="konten" className="min-h-[70svh] outline-none">
        <DictionaryDetail letter={entry} similar={similar} />
      </main>
      <SiteFooter />
    </>
  );
}
