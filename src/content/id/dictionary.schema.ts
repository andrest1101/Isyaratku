import { z } from "zod";

const copyLine = z.string().trim().min(1);

export const dictionaryContentSchema = z.object({
  page: z.object({
    metaTitle: copyLine,
    metaDescription: copyLine,
    eyebrow: copyLine,
    title: copyLine,
    subtitle: copyLine,
    countLabel: copyLine,
  }),
  search: z.object({
    label: copyLine,
    placeholder: copyLine,
    clear: copyLine,
  }),
  filters: z.object({
    label: copyLine,
    all: copyLine,
    learned: copyLine,
    notLearned: copyLine,
  }),
  card: z.object({
    learnedBadge: copyLine,
    notLearnedBadge: copyLine,
    dynamicBadge: copyLine,
    viewDetail: copyLine,
  }),
  empty: copyLine,
  detail: z.object({
    back: copyLine,
    metaTitle: copyLine,
    metaDescription: copyLine,
    shapeLabel: copyLine,
    handCountLabel: copyLine,
    handCountValue: copyLine,
    similarLabel: copyLine,
    noSimilar: copyLine,
    dynamicNote: copyLine,
    missingAsset: copyLine,
    markLearned: copyLine,
    markUnlearned: copyLine,
    practice: copyLine,
    referenceLabel: copyLine,
    relatedTitle: copyLine,
    notFoundTitle: copyLine,
    notFoundText: copyLine,
    notFoundAction: copyLine,
  }),
  progress: z.object({
    learnedCount: copyLine,
  }),
});

export type DictionaryContent = z.infer<typeof dictionaryContentSchema>;
