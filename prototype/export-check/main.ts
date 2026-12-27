import * as tf from "@tensorflow/tfjs";
import "./style.css";

interface GoldenVector {
  input: number[];
  pythonProbabilities: number[];
  pythonArgmax: number;
}

interface GoldenFile {
  purpose: string;
  notForProduction: boolean;
  featureDim: number;
  outputDim: number;
  outputLabels: string[];
  tolerance: number;
  vectors: GoldenVector[];
}

interface ModelInfo {
  modelVersion: string;
  trainedOnSyntheticRandomData: boolean;
  classesAreDummy: boolean;
  inputDim: number;
  outputDim: number;
  files: Record<string, number>;
}

interface VectorResult {
  index: number;
  browserProbabilities: number[];
  pythonProbabilities: number[];
  maxAbsDiff: number;
  browserArgmax: number;
  pythonArgmax: number;
  argmaxMatches: boolean;
}

export interface ExportCheckSummary {
  state: "memuat" | "lulus" | "gagal";
  backend: string;
  modelVersion: string;
  loadMs: number | null;
  tolerance: number | null;
  maxAbsDiff: number | null;
  vectorCount: number;
  argmaxMatches: number;
  vectors: VectorResult[];
  detail: string;
}

declare global {
  interface Window {
    __exportCheck?: { getSummary: () => ExportCheckSummary };
  }
}

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) {
    throw new Error(`Elemen #${id} tidak ditemukan.`);
  }
  return found as T;
}

const statusEl = element<HTMLParagraphElement>("status");
const detailEl = element<HTMLParagraphElement>("detail");
const outputEl = element<HTMLPreElement>("output");
const resultEls = {
  state: element<HTMLElement>("r-state"),
  backend: element<HTMLElement>("r-backend"),
  version: element<HTMLElement>("r-version"),
  vectors: element<HTMLElement>("r-vectors"),
  diff: element<HTMLElement>("r-diff"),
  tolerance: element<HTMLElement>("r-tolerance"),
  load: element<HTMLElement>("r-load"),
  argmax: element<HTMLElement>("r-argmax"),
};

const summary: ExportCheckSummary = {
  state: "memuat",
  backend: "—",
  modelVersion: "—",
  loadMs: null,
  tolerance: null,
  maxAbsDiff: null,
  vectorCount: 0,
  argmaxMatches: 0,
  vectors: [],
  detail: "",
};

function argmax(values: number[]): number {
  let bestIndex = 0;
  let bestValue = Number.NEGATIVE_INFINITY;
  values.forEach((value, index) => {
    if (value > bestValue) {
      bestValue = value;
      bestIndex = index;
    }
  });
  return bestIndex;
}

function updateView(): void {
  document.body.dataset.state = summary.state;
  resultEls.state.textContent = summary.state;
  resultEls.backend.textContent = summary.backend;
  resultEls.version.textContent = summary.modelVersion;
  resultEls.vectors.textContent = String(summary.vectorCount);
  resultEls.diff.textContent =
    summary.maxAbsDiff === null ? "—" : summary.maxAbsDiff.toExponential(3);
  resultEls.tolerance.textContent =
    summary.tolerance === null ? "—" : summary.tolerance.toExponential(3);
  resultEls.load.textContent =
    summary.loadMs === null ? "—" : `${summary.loadMs.toFixed(1)} ms`;
  resultEls.argmax.textContent = `${summary.argmaxMatches}/${summary.vectorCount}`;
  statusEl.textContent =
    summary.state === "lulus"
      ? "Lulus: keluaran browser cocok dengan referensi Python."
      : summary.state === "gagal"
        ? "Gagal: periksa detail di bawah."
        : "Memuat model dan vektor uji...";
  detailEl.textContent = summary.detail;
  outputEl.textContent = JSON.stringify(summary, null, 2);
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Gagal memuat ${url}: HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

function validateGolden(golden: GoldenFile): void {
  if (!Array.isArray(golden.vectors) || golden.vectors.length === 0) {
    throw new Error("Golden vector kosong.");
  }
  for (const vector of golden.vectors) {
    if (vector.input.length !== golden.featureDim) {
      throw new Error("Dimensi input golden vector tidak sesuai.");
    }
    if (vector.pythonProbabilities.length !== golden.outputDim) {
      throw new Error("Dimensi output golden vector tidak sesuai.");
    }
  }
}

async function run(): Promise<void> {
  window.__exportCheck = { getSummary: () => structuredClone(summary) };
  try {
    const requestedBackend = new URLSearchParams(window.location.search).get("backend");
    if (requestedBackend === "cpu") {
      await tf.setBackend("cpu");
    }
    await tf.ready();
    summary.backend = tf.getBackend();

    const [golden, modelInfo] = await Promise.all([
      fetchJson<GoldenFile>("/tfjs-smoke/golden-vector.json"),
      fetchJson<ModelInfo>("/tfjs-smoke/model-info.json"),
    ]);
    validateGolden(golden);
    summary.modelVersion = modelInfo.modelVersion;
    summary.tolerance = golden.tolerance;

    const loadStarted = performance.now();
    const model = await tf.loadLayersModel("/tfjs-smoke/model.json");
    summary.loadMs = performance.now() - loadStarted;

    const results: VectorResult[] = [];
    for (const [index, vector] of golden.vectors.entries()) {
      const inputTensor = tf.tensor2d([vector.input], [1, golden.featureDim]);
      const prediction = model.predict(inputTensor);
      if (Array.isArray(prediction)) {
        inputTensor.dispose();
        prediction.forEach((tensor) => tensor.dispose());
        throw new Error("Model mengembalikan lebih dari satu tensor.");
      }
      const browserProbabilities = Array.from(await prediction.data());
      prediction.dispose();
      inputTensor.dispose();

      const maxAbsDiff = browserProbabilities.reduce((currentMax, probability, classIndex) => {
        const reference = vector.pythonProbabilities[classIndex] ?? 0;
        return Math.max(currentMax, Math.abs(probability - reference));
      }, 0);
      const browserArgmax = argmax(browserProbabilities);
      results.push({
        index,
        browserProbabilities,
        pythonProbabilities: vector.pythonProbabilities,
        maxAbsDiff,
        browserArgmax,
        pythonArgmax: vector.pythonArgmax,
        argmaxMatches: browserArgmax === vector.pythonArgmax,
      });
    }
    model.dispose();

    summary.vectors = results;
    summary.vectorCount = results.length;
    summary.maxAbsDiff = results.reduce((currentMax, item) => Math.max(currentMax, item.maxAbsDiff), 0);
    summary.argmaxMatches = results.filter((item) => item.argmaxMatches).length;
    const passed =
      summary.maxAbsDiff <= golden.tolerance && summary.argmaxMatches === summary.vectorCount;
    summary.state = passed ? "lulus" : "gagal";
    if (!passed) {
      summary.detail = "Selisih atau argmax berada di luar batas toleransi.";
    }
  } catch (error) {
    summary.state = "gagal";
    summary.detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  }
  updateView();
}

updateView();
void run();
