import { expect, test } from "@playwright/test";
import { simulerCatalogue } from "./outils/catalogue-simule";
import { verifierAccessibilite, verifierAucunDebordementHorizontal } from "./outils/verifications";

test.beforeEach(async ({ page }) => {
  await simulerCatalogue(page);
  await page.goto("/");
});

test("afficher_accueil_mixesEtTendances", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Mix Lo-Fi" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Écouter Thé vert/ }).first()).toBeVisible();
});

test("ecouter_morceauDesTendances_lecteurAfficheLeMorceau", async ({ page }) => {
  await page.getByRole("button", { name: /^Écouter Thé vert/ }).first().click();

  const lecteur = page.getByRole("region", { name: "Lecteur" });
  await expect(lecteur).toContainText("Thé vert");
  await expect(page.getByRole("heading", { name: "Écoutés récemment" })).toBeVisible();
});

test("accessibilite_accueil_aucuneViolation", async ({ page }) => {
  await expect(page.getByRole("button", { name: /^Écouter Thé vert/ }).first()).toBeVisible();

  await verifierAccessibilite(page);
});

test("miseEnPage_accueil_aucunDebordementHorizontal", async ({ page }) => {
  await expect(page.getByRole("link", { name: "Mix Lo-Fi" })).toBeVisible();

  await verifierAucunDebordementHorizontal(page);
});
