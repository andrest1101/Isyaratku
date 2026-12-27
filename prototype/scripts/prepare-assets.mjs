import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";

import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const prototypeDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceWasmDir = join(prototypeDir, "node_modules/@mediapipe/tasks-vision/wasm");
// FilesetResolver.forVisionTasks("/mediapipe/wasm") requests these two files.
const visionWasmFiles = ["vision_wasm_internal.js", "vision_wasm_internal.wasm"];
const targetMediapipeDir = join(prototypeDir, "public/mediapipe");
const targetWasmDir = join(targetMediapipeDir, "wasm");
const modelPath = join(targetMediapipeDir, "hand_landmarker.task");

// Official MediaPipe Hand Landmarker (full, float16) bundle.
// Pinned upstream URL and SHA-256 from the official model card.
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const MODEL_SHA256 =
  "fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1";

async function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

async function existingModelIsValid() {
  try {
    const bytes = await readFile(modelPath);
    return (await sha256(bytes)) === MODEL_SHA256;
  } catch {
    return false;
  }
}

async function main() {
  await mkdir(targetMediapipeDir, { recursive: true });
  await rm(targetWasmDir, { recursive: true, force: true });
  await mkdir(targetWasmDir, { recursive: true });
  for (const wasmFile of visionWasmFiles) {
    await cp(join(sourceWasmDir, wasmFile), join(targetWasmDir, wasmFile));
  }

  const packageDir = join(prototypeDir, "node_modules/@mediapipe/tasks-vision");
  for (const noticeFile of ["LICENSE", "NOTICE"]) {
    await cp(join(packageDir, noticeFile), join(targetMediapipeDir, noticeFile));
  }

  if (!(await existingModelIsValid())) {
    process.stdout.write("Mengunduh model HandLandmarker resmi...\n");
    const response = await fetch(MODEL_URL, { redirect: "follow" });
    if (!response.ok) {
      throw new Error(`Gagal mengunduh model: HTTP ${response.status}`);
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    const digest = await sha256(bytes);
    if (digest !== MODEL_SHA256) {
      throw new Error(`SHA-256 model tidak cocok: ${digest}`);
    }
    await writeFile(modelPath, bytes);
  }

  await writeFile(
    join(targetMediapipeDir, "provenance.json"),
    `${JSON.stringify(
      {
        model: "MediaPipe Hand Landmarker (full, float16)",
        sourceUrl: MODEL_URL,
        sha256: MODEL_SHA256,
        license: "Apache-2.0",
        package: "@mediapipe/tasks-vision@1.5.0",
        note: "Disalin oleh prototype/scripts/prepare-assets.mjs; bukan aset isyarat produk.",
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  const modelStats = await stat(modelPath);
  process.stdout.write(`WASM disalin ke ${targetWasmDir}\n`);
  process.stdout.write(
    `Model siap: ${modelPath} (${modelStats.size} byte, SHA-256 cocok)\n`,
  );
}

await main();
