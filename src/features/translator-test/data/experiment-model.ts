import { z } from "zod";
import type { LayersModel, Tensor } from "@tensorflow/tfjs";

const metaSchema = z.object({
  modelVersion: z.string().min(1),
  purpose: z.string().min(1),
  notForProduction: z.literal(true),
  trainingAllowed: z.literal(false),
  inputDim: z.literal(131),
  outputDim: z.number().int().positive(),
  outputLabels: z.array(z.string().min(1)).min(1),
  signerCount: z.number().int().positive(),
  condition: z.string().min(1),
  datasetSha256: z.string().regex(/^[a-f0-9]{64}$/),
  browserParity: z.string(),
  translatorIntegration: z.literal(false),
});

export type ExperimentModelMeta = z.infer<typeof metaSchema>;

export interface LoadedExperimentModel {
  model: LayersModel;
  tf: typeof import("@tensorflow/tfjs");
  meta: ExperimentModelMeta;
}

const artifactBase = "/dev/translator-test/artifacts";

export async function loadExperimentModel(): Promise<LoadedExperimentModel> {
  const metaResponse = await fetch(`${artifactBase}/meta.json`, { cache: "no-store" });
  if (!metaResponse.ok) throw new Error("Model metadata is unavailable");
  const meta = metaSchema.parse(await metaResponse.json());
  if (new Set(meta.outputLabels).size !== meta.outputLabels.length) {
    throw new Error("Model metadata contains duplicate labels");
  }
  if (meta.outputDim !== meta.outputLabels.length) {
    throw new Error("Model output dimension does not match metadata");
  }

  const tf = await import("@tensorflow/tfjs");
  const model = await tf.loadLayersModel(`${artifactBase}/model.json`);
  const inputShape = model.inputs[0]?.shape;
  const outputShape = model.outputs[0]?.shape;
  const inputDim = inputShape?.[inputShape.length - 1];
  const outputDim = outputShape?.[outputShape.length - 1];
  if (inputDim !== meta.inputDim || outputDim !== meta.outputDim) {
    model.dispose();
    throw new Error("Model topology does not match its metadata");
  }

  return { model, tf, meta };
}

export async function predictFeatures(
  loaded: LoadedExperimentModel,
  features: Float32Array,
): Promise<number[]> {
  if (features.length !== loaded.meta.inputDim || !features.every(Number.isFinite)) {
    throw new Error("Input features do not match the pilot model");
  }

  const output = loaded.tf.tidy(() => {
    const input = loaded.tf.tensor2d([Array.from(features)], [1, features.length]);
    const prediction = loaded.model.predict(input);
    if (Array.isArray(prediction)) throw new Error("Expected one model output tensor");
    return prediction as Tensor;
  });
  try {
    return Array.from(await output.data());
  } finally {
    output.dispose();
  }
}
