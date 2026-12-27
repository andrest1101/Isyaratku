import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import type { SpikeMetrics } from "../camera-landmark/main";

const OUTPUT_DIR = resolve(process.cwd(), "test-results");

interface CameraMeasurement {
  label: string;
  browserVersion: string;
  userAgent: string;
  metrics: SpikeMetrics;
  overlayPaintedPixels: number;
  tracksEndedAfterStop: boolean;
  externalRequests: string[];
}

function trackExternalRequests(page: Page): string[] {
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    const isLocalHttp =
      (url.protocol === "http:" || url.protocol === "https:") &&
      (url.hostname === "127.0.0.1" || url.hostname === "localhost");
    const isInline = ["data:", "blob:"].includes(url.protocol);
    if (!isLocalHttp && !isInline) {
      externalRequests.push(request.url());
    }
  });
  return externalRequests;
}

async function measureCamera(
  page: Page,
  label: string,
  query: string,
  browserVersion: string,
): Promise<CameraMeasurement> {
  const externalRequests = trackExternalRequests(page);
  await page.goto(`/camera-landmark/${query}`);
  await page.getByRole("button", { name: "Nyalakan kamera" }).click();

  await expect(page.locator("body")).toHaveAttribute("data-hands", "2", {
    timeout: 60_000,
  });
  await expect(page.locator("body")).toHaveAttribute("data-state", "siap");
  await page.waitForFunction(
    () => (window.__isyaratkuSpike?.getMetrics().frames ?? 0) >= 10,
  );

  await page.getByRole("button", { name: "Reset ukur FPS" }).click();
  await page.waitForTimeout(6_000);

  const metrics = await page.evaluate(() => {
    const result = window.__isyaratkuSpike?.getMetrics();
    if (!result) {
      throw new Error("Metrik spike tidak tersedia.");
    }
    return result;
  });

  expect(metrics.hands).toBe(2);
  expect(metrics.landmarkCount).toBe(42);
  expect(metrics.frames).toBeGreaterThan(30);
  expect(metrics.fps).toBeGreaterThan(0);
  expect(metrics.sourceFps).not.toBeNull();
  expect(metrics.sourceFps ?? 0).toBeGreaterThan(20);
  expect(metrics.rawInputMirrored).toBe(false);

  const overlayPaintedPixels = await page.evaluate(() => {
    const canvas = document.getElementById("overlay");
    if (!(canvas instanceof HTMLCanvasElement)) {
      return 0;
    }
    const context = canvas.getContext("2d");
    if (!context || canvas.width === 0 || canvas.height === 0) {
      return 0;
    }
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = 0;
    for (let index = 3; index < pixels.length; index += 4) {
      if ((pixels[index] ?? 0) > 0) {
        painted += 1;
      }
    }
    return painted;
  });
  expect(overlayPaintedPixels).toBeGreaterThan(100);

  await page.evaluate(() => {
    const video = document.querySelector("video");
    const activeStream = video?.srcObject;
    if (activeStream instanceof MediaStream) {
      (
        window as unknown as { __spikeTracks?: MediaStreamTrack[] }
      ).__spikeTracks = [...activeStream.getTracks()];
    }
  });

  await page.getByRole("button", { name: "Matikan kamera" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-state", "idle");
  await expect(page.locator("body")).toHaveAttribute("data-hands", "0");

  const tracksEndedAfterStop = await page.evaluate(() => {
    const tracks = (
      window as unknown as { __spikeTracks?: MediaStreamTrack[] }
    ).__spikeTracks;
    return (
      Array.isArray(tracks) &&
      tracks.length > 0 &&
      tracks.every((track) => track.readyState === "ended")
    );
  });
  expect(tracksEndedAfterStop).toBe(true);
  expect(externalRequests).toEqual([]);

  return {
    label,
    browserVersion,
    userAgent: await page.evaluate(() => navigator.userAgent),
    metrics,
    overlayPaintedPixels,
    tracksEndedAfterStop,
    externalRequests,
  };
}

test("kamera berhenti saat tab tersembunyi", async ({ page }) => {
  await page.goto("/camera-landmark/");
  await page.getByRole("button", { name: "Nyalakan kamera" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-state", "siap", {
    timeout: 60_000,
  });
  await expect(page.locator("body")).toHaveAttribute("data-hands", "2", {
    timeout: 60_000,
  });

  await page.evaluate(() => {
    const video = document.querySelector("video");
    const activeStream = video?.srcObject;
    if (activeStream instanceof MediaStream) {
      (
        window as unknown as { __spikeTracks?: MediaStreamTrack[] }
      ).__spikeTracks = [...activeStream.getTracks()];
    }
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });

  await expect(page.locator("body")).toHaveAttribute("data-state", "idle");
  await expect(page.locator("body")).toHaveAttribute("data-hands", "0");
  const tracksEnded = await page.evaluate(() => {
    const tracks = (
      window as unknown as { __spikeTracks?: MediaStreamTrack[] }
    ).__spikeTracks;
    return (
      Array.isArray(tracks) &&
      tracks.length > 0 &&
      tracks.every((track) => track.readyState === "ended")
    );
  });
  expect(tracksEnded).toBe(true);
  await expect(page.getByRole("button", { name: "Nyalakan kamera" })).toBeEnabled();
});

for (const variant of [
  { label: "default-gpu-with-cpu-fallback", query: "", expectedBackend: null },
  { label: "cpu", query: "?delegate=CPU", expectedBackend: "CPU" },
] as const) {
  test(`kamera dua tangan dan landmark: ${variant.label}`, async ({ page, browser }) => {
    const measurement = await measureCamera(
      page,
      variant.label,
      variant.query,
      browser.version(),
    );
    if (variant.expectedBackend) {
      expect(measurement.metrics.delegate).toBe(variant.expectedBackend);
    } else {
      expect(["GPU", "CPU"]).toContain(measurement.metrics.delegate);
    }

    mkdirSync(OUTPUT_DIR, { recursive: true });
    writeFileSync(
      resolve(OUTPUT_DIR, `camera-${variant.label}.json`),
      `${JSON.stringify(measurement, null, 2)}\n`,
      "utf8",
    );
  });
}
