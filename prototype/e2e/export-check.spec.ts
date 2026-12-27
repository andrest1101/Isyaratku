import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import type { ExportCheckSummary } from "../export-check/main";

const OUTPUT_DIR = resolve(process.cwd(), "test-results");

for (const variant of [
  { label: "default", query: "", expectedBackend: null },
  { label: "cpu", query: "?backend=cpu", expectedBackend: "cpu" },
] as const) {
  test(`golden vector TF.js di browser: ${variant.label}`, async ({
    page,
    browser,
  }) => {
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
    await page.goto(`/export-check/${variant.query}`);
    await expect(page.locator("body")).not.toHaveAttribute("data-state", "memuat"); // quick UX guard
    await expect(page.locator("body")).toHaveAttribute("data-state", "lulus", {
      timeout: 60_000,
    });

    const summary = await page.evaluate(() => {
      const result = window.__exportCheck?.getSummary();
      if (!result) {
        throw new Error("Ringkasan pemeriksaan ekspor tidak tersedia.");
      }
      return result;
    });

    expect(summary.vectorCount).toBeGreaterThanOrEqual(5);
    expect(summary.argmaxMatches).toBe(summary.vectorCount);
    expect(summary.maxAbsDiff).not.toBeNull();
    expect(summary.tolerance).not.toBeNull();
    expect(summary.maxAbsDiff ?? Infinity).toBeLessThanOrEqual(summary.tolerance ?? 0);
    if (variant.expectedBackend) {
      expect(summary.backend).toBe(variant.expectedBackend);
    }
    expect(externalRequests).toEqual([]);

    const record: ExportCheckSummary & {
      browserVersion: string;
      userAgent: string;
      externalRequests: string[];
    } = {
      ...summary,
      browserVersion: browser.version(),
      userAgent: await page.evaluate(() => navigator.userAgent),
      externalRequests,
    };

    mkdirSync(OUTPUT_DIR, { recursive: true });
    writeFileSync(
      resolve(OUTPUT_DIR, `export-check-${variant.label}.json`),
      `${JSON.stringify(record, null, 2)}\n`,
      "utf8",
    );
  });
}
