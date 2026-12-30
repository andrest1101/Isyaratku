import { z } from "zod";

const copyLine = z.string().trim().min(1);
const letterPattern = /^[A-Z]$/;
const slugPattern = /^[a-z]$/;

export const letterEntrySchema = z.object({
  letter: z.string().regex(letterPattern),
  slug: z.string().regex(slugPattern),
  dynamic: z.boolean(),
  handCount: z.union([z.literal(1), z.literal(2)]),
  description: copyLine,
  imageSrc: z.string().trim().startsWith("/signs/bisindo/letters/"),
  imageAlt: copyLine,
  unit: z.number().int().min(1).max(8),
  similarTo: z.array(z.string().regex(letterPattern)).optional(),
  source: copyLine,
  license: copyLine,
  reviewedBy: copyLine.nullable(),
  status: z.enum(["ready", "needs_owner_content"]),
});

export const lettersContentSchema = z
  .array(letterEntrySchema)
  .length(26)
  .superRefine((entries, context) => {
    const seenLetters = new Set<string>();
    const seenSlugs = new Set<string>();
    const seenImages = new Set<string>();
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    entries.forEach((entry, index) => {
      if (entry.letter !== alphabet[index]) {
        context.addIssue({
          code: "custom",
          message: "Urutan huruf harus A-Z",
          path: [index, "letter"],
        });
      }
      if (entry.slug !== entry.letter.toLowerCase()) {
        context.addIssue({
          code: "custom",
          message: "Slug harus huruf kecil dari letter",
          path: [index, "slug"],
        });
      }
      if (seenLetters.has(entry.letter)) {
        context.addIssue({
          code: "custom",
          message: "Huruf duplikat",
          path: [index, "letter"],
        });
      }
      if (seenSlugs.has(entry.slug)) {
        context.addIssue({
          code: "custom",
          message: "Slug duplikat",
          path: [index, "slug"],
        });
      }
      if (seenImages.has(entry.imageSrc)) {
        context.addIssue({
          code: "custom",
          message: "Gambar duplikat",
          path: [index, "imageSrc"],
        });
      }
      if (entry.imageSrc !== `/signs/bisindo/letters/${entry.slug}.webp`) {
        context.addIssue({
          code: "custom",
          message: "Path gambar harus sesuai slug",
          path: [index, "imageSrc"],
        });
      }
      if (entry.status === "ready" && entry.reviewedBy === null) {
        context.addIssue({
          code: "custom",
          message: "Entri ready wajib memiliki reviewedBy",
          path: [index, "reviewedBy"],
        });
      }
      if (entry.status === "ready" && !entry.imageAlt.trim()) {
        context.addIssue({
          code: "custom",
          message: "Entri ready wajib memiliki imageAlt",
          path: [index, "imageAlt"],
        });
      }
      seenLetters.add(entry.letter);
      seenSlugs.add(entry.slug);
      seenImages.add(entry.imageSrc);
    });
  });

export type LetterEntry = z.infer<typeof letterEntrySchema>;
export type LettersContent = z.infer<typeof lettersContentSchema>;
