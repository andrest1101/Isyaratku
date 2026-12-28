import { expect, test } from "@playwright/test";

test("renders the Indonesian foundation page with security headers", async ({ page, request }) => {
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
  await expect(page.getByRole("heading", { level: 1, name: "IsyaratKu" })).toBeVisible();
  await expect(page.getByText("Jembatan Komunikasi Tanpa Suara.")).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("keeps the internal design showcase out of production builds", async ({ request }) => {
  const response = await request.get("/dev/design");
  expect(response.status()).toBe(404);
});
