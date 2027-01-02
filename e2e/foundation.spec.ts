import { expect, test } from "@playwright/test";

test("renders the Indonesian landing page with security headers", async ({ page, request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);

  const headers = response.headers();
  expect(headers["permissions-policy"]).toContain("camera=(self)");
  expect(headers["content-security-policy"]).toContain("wasm-unsafe-eval");
  expect(headers["content-security-policy"]).toContain("object-src 'none'");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-content-type-options"]).toBe("nosniff");

  const pageErrors: string[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });

  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await expect(page).toHaveTitle("IsyaratKu: Jembatan Komunikasi Tanpa Suara");

  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText(/Tunjukkan tanganmu\./);
  await expect(heading).toContainText("Lihat hurufnya.");

  await expect(page.getByText("Videomu tidak pernah keluar dari perangkatmu.")).toBeVisible();
  await expect(page.getByText("Dari kamera ke huruf.")).toBeVisible();
  await expect(page.getByText("Satu alat, banyak jalan.")).toBeVisible();
  await expect(page.getByText("Belajar sedikit setiap hari.")).toBeVisible();
  await expect(page.getByText("Videomu tetap di perangkatmu.")).toBeVisible();
  await expect(page.getByText("Siap untuk saat mendesak.")).toBeVisible();
  await expect(page.getByText("Pertanyaan yang sering muncul.")).toBeVisible();
  await expect(page.getByText("Mulai sekarang.")).toBeVisible();
  const finalCta = page.getByRole("link", {
    name: "Klik untuk membuka halaman Terjemahkan",
  });
  await expect(finalCta).toBeVisible();
  await expect(finalCta).toHaveText("Klik");
  await expect(finalCta).toHaveAttribute("href", "/translator");

  await expect(page.getByText("Langkah 01 / 03")).toBeVisible();
  await expect(page.getByRole("button", { name: /Jeda|Lanjutkan/ })).toHaveCount(0);
  await page.getByRole("button", { name: /Tunjukkan abjad jari/ }).click();
  await expect(page.getByText("Langkah 02 / 03")).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("expands the FAQ and flips the emergency teaser", async ({ page }) => {
  await page.goto("/");

  const faqTrigger = page.getByRole("button", { name: "BISINDO atau SIBI?" });
  await faqTrigger.click();
  await expect(page.getByText("IsyaratKu memakai BISINDO.")).toBeVisible();

  const flipButton = page.getByRole("button", {
    name: "Balik kartu untuk melihat tampilan layar penuh",
  });
  await flipButton.click();
  await expect(page.getByText("Sisi belakang kartu ditampilkan.")).toBeVisible();
});

test("app animation preference overrides system reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "false");
  const pageAnimationDuration = async () =>
    page
      .locator(".page-enter")
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).animationDuration));

  expect(await pageAnimationDuration()).toBeGreaterThan(0.1);

  await page.goto("/settings");
  await page.getByRole("switch", { name: "Kurangi animasi" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "true");
  expect(await pageAnimationDuration()).toBeLessThanOrEqual(0.001);

  await page.getByRole("switch", { name: "Kurangi animasi" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "false");
  expect(await pageAnimationDuration()).toBeGreaterThan(0.1);
});

test("keeps internal development tools out of production builds", async ({ request }) => {
  const designResponse = await request.get("/dev/design");
  const collectResponse = await request.get("/dev/collect");
  const translatorTestResponse = await request.get("/dev/translator-test");
  const artifactResponse = await request.get("/dev/translator-test/artifacts/meta.json");
  expect(designResponse.status()).toBe(404);
  expect(collectResponse.status()).toBe(404);
  expect(translatorTestResponse.status()).toBe(404);
  expect(artifactResponse.status()).toBe(404);
});
