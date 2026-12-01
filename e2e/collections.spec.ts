import { expect, test } from "@playwright/test";
import { simulerCatalogue } from "./outils/catalogue-simule";
import { verifierAccessibilite } from "./outils/verifications";

test.beforeEach(async ({ page }) => {
  await simulerCatalogue(page);
});

test("mix_toutEcouter_lanceLePremierMorceau", async ({ page }) => {
  await page.goto("/#/mix/jazz");

  await page.getByRole("button", { name: "Tout écouter" }).click();

  await expect(page.getByRole("region", { name: "Lecteur" })).toContainText("Thé vert");
});

test("mix_styleInconnu_pageIntrouvable", async ({ page }) => {
  await page.goto("/#/mix/polka");

  await expect(page.getByRole("heading", { name: "Page introuvable" })).toBeVisible();
});

test("artiste_page_affichePhotoEtDiscographie", async ({ page }) => {
  await page.goto("/#/artiste/a1");

  await expect(page.getByRole("img", { name: "Photo de Kyoto Beats" })).toBeVisible();
  await expect(page.getByText("Artiste vérifié")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Écouter / })).toHaveCount(3);
});

test("accessibilite_mixEtArtiste_aucuneViolation", async ({ page }) => {
  await page.goto("/#/mix/lofi");
  await expect(page.getByRole("heading", { level: 1, name: "Mix Lo-Fi" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Écouter / })).toHaveCount(3);
  await verifierAccessibilite(page);

  await page.goto("/#/artiste/a1");
  await expect(page.getByRole("heading", { level: 1, name: "Kyoto Beats" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Écouter / })).toHaveCount(3);
  await verifierAccessibilite(page);
});
