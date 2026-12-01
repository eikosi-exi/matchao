import { expect, test, type Page } from "@playwright/test";

const DOSSIER = "docs/captures";

const attendreImages = (page: Page) =>
  page.waitForFunction(() => [...document.images].every((image) => image.complete), undefined, { timeout: 15_000 });

const preparer = async (page: Page) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tendances de la semaine" })).toBeVisible();
  await page.getByRole("button", { name: /^Écouter / }).first().click();
  await page.mouse.move(0, 0);
  await attendreImages(page).catch(() => undefined);
};

test("capturer_telephone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await preparer(page);
  await page.getByRole("button", { name: /^Ouvrir le lecteur/ }).click();
  await attendreImages(page).catch(() => undefined);

  await page.screenshot({ path: `${DOSSIER}/telephone.png` });
});

test("capturer_ordinateur", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await preparer(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("heading", { level: 1 }).hover();

  await page.screenshot({ path: `${DOSSIER}/ordinateur.png` });
});
