import { expect, test } from "@playwright/test";

test("starts and stops the local camera through the permission flow", async ({ page }) => {
  const thirdPartyRequests: string[] = [];
  await page.goto("/translator");
  const localOrigin = new URL(page.url()).origin;
  page.on("request", (request) => {
    const requestUrl = new URL(request.url());
    if (requestUrl.origin !== localOrigin) {
      thirdPartyRequests.push(request.url());
    }
  });

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Nyalakan kamera" }).click();
  const permissionDialog = page.getByRole("dialog");
  await expect(permissionDialog).toBeVisible();
  await permissionDialog.getByRole("button", { name: "Izinkan kamera" }).click();

  await expect(page.getByRole("button", { name: "Matikan kamera" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole("status")).toContainText("Tangan belum terlihat", {
    timeout: 15_000,
  });

  await page.evaluate(() => {
    const video = document.querySelector("video");
    const stream = video?.srcObject;
    if (!(stream instanceof MediaStream)) throw new Error("Camera stream is missing");
    (window as Window & { __testCameraTracks?: MediaStreamTrack[] }).__testCameraTracks =
      stream.getTracks();
  });

  await page.getByRole("button", { name: "Matikan kamera" }).click();
  await expect(page.getByRole("button", { name: "Nyalakan kamera" })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const testWindow = window as Window & { __testCameraTracks?: MediaStreamTrack[] };
        return testWindow.__testCameraTracks?.every((track) => track.readyState === "ended");
      }),
    )
    .toBe(true);
  expect(thirdPartyRequests).toEqual([]);
});
