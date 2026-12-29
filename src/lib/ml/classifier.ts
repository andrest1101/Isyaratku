import { translatorConfig } from "@/config/translator.config";
import { getSignSystemPaths, type SignSystemId } from "@/config/sign-systems";
import {
  isValidFeatureVector,
  selectTopPrediction,
  type TranslatorClassifier,
} from "@/features/translator/domain/classifier";
import type { Prediction } from "@/features/translator/domain/commit-engine";

import { parseClassifierMeta, type ClassifierMeta } from "./classifier-meta";

export interface ProductionClassifier extends TranslatorClassifier {
  readonly meta: ClassifierMeta;
  dispose(): void;
}

export type ClassifierLoadResult =
  | { status: "ready"; classifier: ProductionClassifier; meta: ClassifierMeta }
  | { status: "unavailable" }
  | { status: "error" };

const META_CACHE = "no-store";

/**
 * Memuat classifier produksi dari `/models/{sistem}/classifier`. Jika `meta.json`
 * tidak tersedia (404), hasilnya `unavailable` dan tidak ada fallback ke artefak
 * pilot/eksperimen. TF.js hanya diimpor dinamis setelah metadata valid.
 */
export async function loadProductionClassifier(
  signSystem: SignSystemId = translatorConfig.signSystem,
): Promise<ClassifierLoadResult> {
  if (signSystem !== translatorConfig.signSystem) {
    return { status: "error" };
  }

  const basePath = getSignSystemPaths(signSystem).classifier;
  let metaResponse: Response;

  try {
    metaResponse = await fetch(`${basePath}/meta.json`, { cache: META_CACHE });
  } catch {
    return { status: "error" };
  }

  if (metaResponse.status === 404) {
    return { status: "unavailable" };
  }
  if (!metaResponse.ok) {
    return { status: "error" };
  }

  let rawMeta: unknown;
  try {
    rawMeta = await metaResponse.json();
  } catch {
    return { status: "error" };
  }

  const meta = parseClassifierMeta(rawMeta);
  if (!meta || meta.signSystem !== signSystem) {
    return { status: "error" };
  }

  try {
    const tf = await import("@tensorflow/tfjs");
    const model = await tf.loadLayersModel(`${basePath}/model.json`);
    const inputShape = model.inputs[0]?.shape;
    const outputShape = model.outputs[0]?.shape;
    const inputDim = inputShape?.[inputShape.length - 1];
    const outputDim = outputShape?.[outputShape.length - 1];

    if (inputDim !== meta.inputDim || outputDim !== meta.outputDim) {
      model.dispose();
      return { status: "error" };
    }

    let disposed = false;

    const classifier: ProductionClassifier = {
      meta,
      async predict(features) {
        if (disposed || !isValidFeatureVector(features, meta.inputDim)) {
          return null;
        }

        const output = tf.tidy(() => {
          const input = tf.tensor2d([Array.from(features)], [1, features.length]);
          const prediction = model.predict(input);
          if (Array.isArray(prediction)) {
            throw new Error("Output model harus berupa satu tensor.");
          }
          return prediction;
        });

        try {
          const probabilities = Array.from(await output.data());
          const result: Prediction | null = selectTopPrediction(probabilities, meta.outputLabels);
          return result;
        } finally {
          output.dispose();
        }
      },
      dispose() {
        if (!disposed) {
          disposed = true;
          model.dispose();
        }
      },
    };

    return { status: "ready", classifier, meta };
  } catch {
    return { status: "error" };
  }
}
