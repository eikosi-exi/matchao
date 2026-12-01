import { expect, test } from "@playwright/test";
import { simulerCatalogue } from "./outils/catalogue-simule";
import { verifierAccessibilite } from "./outils/verifications";

test.beforeEach(async ({ page }) => {
  await simulerCatalogue(page);
  await page.goto("/#/recherche");
});

test("rechercher_artiste_afficheArtistesEtTitres", async ({ page }) => {
  await page.getByLabel("Un titre ou un artiste").fill("kyoto");

  await expect(page).toHaveURL(/recherche\?q=kyoto/);
  await expect(page.getByRole("region", { name: "Artistes" }).getByRole("link", { name: "Kyoto Beats" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Écouter Pluie sur Kyoto/ })).toBeVisible();
});

test("rechercher_aucunResultat_messageVide", async ({ page }) => {
  await page.getByLabel("Un titre ou un artiste").fill("aucun");

  await expect(page.getByText("Aucun résultat pour « aucun »")).toBeVisible();
});

test("ouvrirArtiste_depuisLaRecherche_afficheToutesSesMusiques", async ({ page }) => {
  await page.getByLabel("Un titre ou un artiste").fill("kyoto");
  await page.getByRole("region", { name: "Artistes" }).getByRole("link", { name: "Kyoto Beats" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Kyoto Beats" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Écouter / })).toHaveCount(3);
});

test("accessibilite_recherche_aucuneViolation", async ({ page }) => {
  await page.getByLabel("Un titre ou un artiste").fill("kyoto");
  await expect(page.getByRole("region", { name: "Titres" })).toBeVisible();

  await verifierAccessibilite(page);
});
