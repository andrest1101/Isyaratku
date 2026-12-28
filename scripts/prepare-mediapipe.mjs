import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, stat } from "node:fs/promises";

import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "..");

// Model berasal dari aset resmi yang sudah dipin di prototipe. Dapat
// dioverride lewat env `MEDIAPIPE_SOURCE` untuk sumber model lain yang
// sudah disediakan dan provenance-nya dipastikan pemilik proyek.
const modelSourceDir = process.env.MEDIAPIPE_SOURCE
  ? resolve(process.cwd(), process.env.MEDIAPIPE_SOURCE)
  : join(repoRoot, "prototype", "public", "mediapipe");
const visionPackageDir = join(repoRoot, "node_modules", "@mediapipe", "tasks-vision");

const targetDir = join(repoRoot, "public", "mediapipe");
const targetWasmDir = join(targetDir, "wasm");

// Model resmi MediaPipe Hand Landmarker (full, float16).
// Nilai dipinned dari model card resmi; skrip gagal kalau hash tidak cocok.
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const MODEL_SHA256 = "fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1";

// FilesetResolver.forVisionTasks() memerlukan wasm di direktori ini.
const WASM_FILES = ["vision_wasm_internal.js", "vision_wasm_internal.wasm"];

const COPIES = [
  {
    from: join(modelSourceDir, "hand_landmarker.task"),
    to: join(targetDir, "hand_landmarker.task"),
  },
  ...WASM_FILES.map((file) => ({
    from: join(visionPackageDir, "wasm", file),
    to: join(targetWasmDir, file),
  })),
  { from: join(visionPackageDir, "LICENSE"), to: join(targetDir, "LICENSE") },
  { from: join(visionPackageDir, "NOTICE"), to: join(targetDir, "NOTICE") },
  { from: join(modelSourceDir, "provenance.json"), to: join(targetDir, "provenance.json") },
];

async function assertFileExists(filePath) {
  try {
    await stat(filePath);
  } catch {
    throw new Error(`File sumber tidak ditemukan: ${filePath}`);
  }
}

async function assertModelSha256() {
  const bytes = await readFile(join(targetDir, "hand_landmarker.task"));
  const digest = createHash("sha256").update(bytes).digest("hex");

  if (digest !== MODEL_SHA256) {
    throw new Error(`SHA-256 model tidak cocok: ${digest}. Wajib ${MODEL_SHA256}.`);
  }
}

async function main() {
  for (const copy of COPIES) {
    await assertFileExists(copy.from);
  }

  await mkdir(targetDir, { recursive: true });
  await mkdir(targetWasmDir, { recursive: true });
  await rm(targetWasmDir, { recursive: true, force: true });
  await mkdir(targetWasmDir, { recursive: true });

  for (const copy of COPIES) {
    await cp(copy.from, copy.to);
  }

  await assertModelSha256();

  const modelStats = await stat(join(targetDir, "hand_landmarker.task"));
  process.stdout.write(
    `Model siap: ${join(targetDir, "hand_landmarker.task")} (${modelStats.size} byte, SHA-256 cocok)\n`,
  );
  process.stdout.write(`WASM disalin ke ${targetWasmDir}\n`);
  process.stdout.write(`Asli: ${MODEL_URL}\n`);
}

await main();
