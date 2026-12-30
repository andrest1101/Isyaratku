import { expect, test } from "@playwright/test";

test("learn path lists units, opens the first lesson, and keeps locked lessons closed", async ({
  page,
}) => {
  await page.goto("/learn");

  await expect(
    page.getByRole("heading", { level: 1, name: "Belajar Abjad Isyarat" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 3, name: "Huruf dasar satu tangan" }),
  ).toBeVisible();
  await expect(page.getByText(/Menyusul/).first()).toBeVisible();

  await page.goto("/learn/c");
  await expect(page.getByText(/unit sebelumnya/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Mulai latihan" })).toHaveCount(0);

  await page.goto("/learn/e");
  await expect(
    page.getByRole("heading", { level: 2, name: "Perhatikan bentuk tangan huruf E." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mulai latihan" }).click();
  await expect(page.getByText("Model produksi belum tersedia")).toBeVisible();
  await page.getByRole("button", { name: "Lewati latihan kamera" }).click();
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
});

test("dictionary searches and opens a letter detail page", async ({ page }) => {
  await page.goto("/dictionary");

  await expect(page.getByRole("heading", { level: 1, name: "Kamus Abjad" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat detail huruf A" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Lihat detail huruf / })).toHaveCount(26);

  await page.getByLabel("Cari huruf").fill("j");
  await expect(page.getByRole("link", { name: /^Lihat detail huruf / })).toHaveCount(1);
  await page.getByRole("link", { name: "Lihat detail huruf J" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "J" })).toBeVisible();
  await expect(page.getByText("Huruf ini butuh gerakan. Lihat peragaan.")).toBeVisible();
  await page.getByRole("button", { name: "Tandai sudah dipelajari" }).click();
  await expect(page.getByRole("button", { name: "Tandai belum dipelajari" })).toBeVisible();
});

test("emergency card stores a custom phrase across reloads and flips the reader", async ({
  page,
}) => {
  await page.goto("/emergency");

  await expect(page.getByRole("heading", { level: 1, name: "Kartu Darurat" })).toBeVisible();
  await expect(page.getByText("112", { exact: true })).toBeVisible();
  await expect(page.getByText("Saya Teman Tuli. Saya tidak bisa mendengar.")).toBeVisible();

  const input = page.getByLabel("Tulis frasamu");
  await expect(input).toBeEnabled();
  await input.fill("Tolong panggil polisi.");
  await page.getByRole("button", { name: "Tambah frasa" }).click();
  await expect(page.getByText("Frasa tersimpan di perangkat ini.")).toBeVisible();

  await page.reload();
  await expect(page.getByText("Tolong panggil polisi.")).toBeVisible();

  await page.getByRole("button", { name: "Tampilkan layar penuh" }).last().click();
  const dialog = page.getByRole("dialog", { name: "Tampilan layar penuh" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Tolong panggil polisi.");

  await dialog.getByRole("button", { name: "Balik layar" }).click();
  await expect(dialog.getByText("Teks dibalik untuk dibaca dari seberang meja.")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("settings persist choices and clear all local data after confirmation", async ({ page }) => {
  await page.goto("/settings");

  await expect(page.getByRole("heading", { level: 1, name: "Pengaturan" })).toBeVisible();
  const sound = page.getByRole("switch", { name: "Suara" });
  await expect(sound).toHaveAttribute("aria-checked", "false", { timeout: 10_000 });
  await sound.click();
  await expect(sound).toHaveAttribute("aria-checked", "true");

  await page.locator('label[for="settings-text-size-besar"]').click();
  await page.reload();
  await expect(page.getByRole("switch", { name: "Suara" })).toHaveAttribute(
    "aria-checked",
    "true",
    { timeout: 10_000 },
  );
  await expect(page.getByRole("radio", { name: "Besar", exact: true })).toBeChecked();

  await page.getByRole("button", { name: "Hapus semua data saya" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(
    "Progres, pengaturan, dan kartu buatanmu akan dihapus dari perangkat ini. Lanjutkan?",
  );
  await dialog.getByRole("button", { name: "Hapus", exact: true }).click();

  await expect(page.getByText("Semua data di perangkat ini sudah dihapus.")).toBeVisible();
  await expect(page.getByRole("switch", { name: "Suara" })).toHaveAttribute(
    "aria-checked",
    "false",
  );
  const storedKeys = await page.evaluate(() => Object.keys(window.localStorage));
  expect(storedKeys.filter((key) => key.startsWith("isyaratku-"))).toEqual([]);
});

test("static pages and metadata routes are reachable", async ({ page }) => {
  for (const [path, title] of [
    ["/guide", "Panduan Memakai Kamera"],
    ["/about", "Tentang IsyaratKu"],
    ["/privacy", "Privasi"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(title);
  }

  await page.goto("/robots.txt");
  await expect(page.locator("body")).toContainText("Sitemap:");
  await page.goto("/sitemap.xml");
  await expect(page.locator("body")).toContainText("/dictionary");

  const missing = await page.goto("/halaman-tidak-ada");
  expect(missing?.status()).toBe(404);
  await expect(page.getByText("Halaman tidak ditemukan.")).toBeVisible();
});
