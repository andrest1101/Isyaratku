import { z } from "zod";

import { featureSpec } from "@/features/translator/domain/extract-features";

const labelPattern = /^(?:[A-Z]|netral)$/;
const sha256Pattern = /^[a-f0-9]{64}$/;

const classifierMetaSchema = z
  .object({
    modelVersion: z.string().trim().min(1),
    signSystem: z.literal(featureSpec.signSystem),
    featureSpecVersion: z.string().trim().min(1),
    inputDim: z.literal(featureSpec.size),
    outputDim: z.number().int().positive(),
    outputLabels: z.array(z.string().regex(labelPattern)).min(1),
    trainingAllowed: z.literal(true),
    notForProduction: z.literal(false),
    labelsReviewed: z.literal(true),
    signerCount: z.number().int().min(3),
    datasetSha256: z.string().regex(sha256Pattern),
  })
  .superRefine((meta, context) => {
    if (meta.outputDim !== meta.outputLabels.length) {
      context.addIssue({
        code: "custom",
        message: "outputDim harus sama dengan jumlah outputLabels",
        path: ["outputDim"],
      });
    }
    if (new Set(meta.outputLabels).size !== meta.outputLabels.length) {
      context.addIssue({
        code: "custom",
        message: "outputLabels tidak boleh duplikat",
        path: ["outputLabels"],
      });
    }
  });

export type ClassifierMeta = z.infer<typeof classifierMetaSchema>;

/**
 * Validasi metadata classifier produksi. Artefak pilot/eksperimen
 * (`trainingAllowed: false`, `notForProduction: true`) selalu ditolak agar tidak
 * pernah dipakai sebagai model production.
 */
export function parseClassifierMeta(raw: unknown): ClassifierMeta | null {
  const parsed = classifierMetaSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
