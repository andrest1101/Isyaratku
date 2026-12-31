import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("text-to-sign turns a typed word into a playable letter sequence", async ({ page }) => {
  await page.goto("/text-to-sign");

  await expect(
    page.getByRole("heading", { level: 1, name: "Ketik, lihat abjad jarinya." }),
  ).toBeVisible();
  await expect(page.getByText("Mulai dengan satu kata")).toBeVisible();

  const input = page.getByRole("textbox", { name: "Ketik satu kata" });
  await input.fill("ha lo!");
  await expect(input).toHaveValue("HA LO");
  await expect(page.getByRole("button", { name: /^Lihat huruf / })).toHaveCount(4);
  await expect(page.getByText("Huruf 1 dari 4")).toBeVisible();

  await page.getByRole("button", { name: "Lihat huruf O" }).click();
  await expect(page.getByText("Huruf 4 dari 4")).toBeVisible();
  await expect(page.getByText("Peragaan huruf O")).toBeVisible();

  await page.getByRole("button", { name: "Bersihkan" }).click();
  await expect(input).toHaveValue("");
  await expect(page.getByText("Mulai dengan satu kata")).toBeVisible();
});

test("conversation keeps both sides in sync and clears the in-memory transcript", async ({
  page,
}) => {
  await page.goto("/conversation");

  await expect(page.getByRole("heading", { level: 1, name: "Percakapan Dua Arah" })).toBeVisible();
  await expect(page.getByText("Pengenal abjad jari belum tersedia")).toBeVisible();
  await expect(
    page.getByText("Percakapan hanya ada selama halaman ini terbuka. Tidak disimpan."),
  ).toBeVisible();

  await page.getByRole("button", { name: "Kirim" }).click();
  await expect(page.getByText("Tulis pesan dulu sebelum mengirim.")).toBeVisible();

  const input = page.getByLabel("Ketik pesanmu di sini.");
  await input.fill("Halo, apa kabar?");
  await page.getByRole("button", { name: "Kirim" }).click();

  await expect(page.getByText("Halo, apa kabar?")).toHaveCount(2);
  await expect(page.getByText("Pesan terkirim.")).toBeVisible();
  await expect(input).toHaveValue("");

  await page.getByRole("button", { name: "Bersihkan percakapan" }).click();
  await expect(page.getByText("Percakapan dibersihkan.")).toBeVisible();
  await expect(page.getByText("Halo, apa kabar?")).toHaveCount(0);
});

test("guess game runs ten questions to the result and can be replayed", async ({ page }) => {
  await page.goto("/game");

  await expect(page.getByRole("heading", { level: 1, name: "Tebak Isyarat" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Isyaratkan!" })).toBeVisible();
  await expect(page.getByText("Menyusul")).toBeVisible();

  await page.getByRole("button", { name: "Mulai" }).click();

  for (let index = 0; index < 10; index += 1) {
    await expect(page.getByText(`Soal ${index + 1} dari 10`)).toBeVisible();
    const options = page.getByRole("button", { name: /^Pilih huruf / });
    await expect(options).toHaveCount(4);
    await options.first().click();

    const next = page.getByRole("button", {
      name: index === 9 ? "Lihat hasil" : "Soal berikutnya",
    });
    await expect(next).toBeEnabled();
    await next.click();
  }

  await expect(page.getByRole("heading", { level: 2, name: "Selesai!" })).toBeVisible();
  await expect(page.getByText(/dari 100$/)).toBeVisible();

  await page.getByRole("button", { name: "Main lagi" }).click();
  await expect(page.getByText("Soal 1 dari 10")).toBeVisible();
});

test("PWA manifest, service worker, and offline indicator are wired", async ({ page, request }) => {
  const manifestResponse = await request.get("/manifest.webmanifest");
  expect(manifestResponse.ok()).toBe(true);
  const manifest = (await manifestResponse.json()) as {
    name: string;
    display: string;
    start_url: string;
    icons: { src: string; sizes: string }[];
  };
  expect(manifest.name).toBe("IsyaratKu");
  expect(manifest.display).toBe("standalone");
  expect(manifest.start_url).toBe("/");
  expect(manifest.icons).toHaveLength(3);

  const swResponse = await request.get("/sw.js");
  expect(swResponse.ok()).toBe(true);
  expect(await swResponse.text()).toContain("isyaratku-static");

  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );

  await page.context().setOffline(true);
  try {
    await expect(
      page.getByText("Kamu sedang offline. Sebagian fitur tetap bisa dipakai."),
    ).toBeVisible();
  } finally {
    await page.context().setOffline(false);
  }
  await expect(
    page.getByText("Kamu sedang offline. Sebagian fitur tetap bisa dipakai."),
  ).toHaveCount(0);
});

test("key pages pass automated WCAG A/AA checks", async ({ page }) => {
  for (const path of [
    "/",
    "/text-to-sign",
    "/conversation",
    "/game",
    "/dictionary",
    "/emergency",
  ]) {
    await page.goto(path);
    // Tunggu hidrasi dan animasi masuk selesai agar kontras diukur pada keadaan akhir.
    await page.waitForTimeout(900);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations, `Axe violations on ${path}`).toEqual([]);
  }
});
