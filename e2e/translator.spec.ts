import { expect, test } from "@playwright/test";

test("shows the honest production-model state and local-only requests", async ({ page }) => {
  const requestedPaths: string[] = [];
  const thirdPartyRequests: string[] = [];
  const localOrigin = new URL(test.info().project.use.baseURL ?? "http://127.0.0.1:3100").origin;
  page.on("request", (request) => {
    const url = new URL(request.url());
    requestedPaths.push(url.pathname);
    if (url.origin !== localOrigin) {
      thirdPartyRequests.push(request.url());
    }
  });

  await page.goto("/translator");

  await expect(page.getByRole("heading", { level: 1, name: "Pengenal Abjad Jari" })).toBeVisible();
  await expect(page.getByText("Model produksi belum tersedia")).toBeVisible();
  await expect(page.getByText("Hurufnya akan muncul di sini.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Nyalakan kamera" })).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");

  expect(requestedPaths).toContain("/models/bisindo/classifier/meta.json");
  expect(requestedPaths.some((path) => path.startsWith("/dev/translator-test"))).toBe(false);
  expect(requestedPaths.some((path) => path.includes("pilot-01"))).toBe(false);
  expect(thirdPartyRequests).toEqual([]);
});

test("exposes accessible controls, sensitivity, shortcuts help, and TTS fallback", async ({
  page,
}) => {
  await page.goto("/translator");

  await expect(page.getByRole("button", { name: "Sedang" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Tinggi" }).click();
  await expect(page.getByRole("button", { name: "Tinggi" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await expect(page.getByText(/Rendah: lebih sedikit salah, lebih lambat/)).toBeVisible();

  await page.getByRole("button", { name: /Agar tangan terlihat jelas/ }).click();
  await expect(page.getByText(/Hadap sumber cahaya/)).toBeVisible();

  await page.getByRole("button", { name: /Pintasan keyboard/ }).click();
  await expect(page.getByText("Tambah spasi")).toBeVisible();
  await expect(page.getByText("Hapus huruf terakhir")).toBeVisible();
  await expect(page.getByText("Salin teks")).toBeVisible();

  // Regresi: panel tips/pintasan yang memanjang tidak boleh ikut meregangkan
  // tombol sensitivitas menjadi kapsul vertikal raksasa.
  const sensitivityHeights = await Promise.all(
    ["Rendah", "Sedang", "Tinggi"].map(async (name) => {
      const box = await page.getByRole("button", { name, exact: true }).boundingBox();
      return box?.height ?? 0;
    }),
  );
  for (const height of sensitivityHeights) {
    expect(height).toBeGreaterThan(0);
    expect(height).toBeLessThan(80);
  }

  for (const name of ["Spasi", "Hapus", "Bersihkan", "Salin", "Baca"]) {
    await expect(page.getByRole("button", { name, exact: true })).toBeDisabled();
  }
});
