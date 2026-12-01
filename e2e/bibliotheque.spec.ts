import { expect, test } from "@playwright/test";
import { simulerCatalogue } from "./outils/catalogue-simule";
import { verifierAccessibilite } from "./outils/verifications";

test.beforeEach(async ({ page }) => {
  await simulerCatalogue(page);
});

test("playlist_parcoursComplet_creerAjouterRetrouverSupprimer", async ({ page }) => {
  await page.goto("/#/mix/lofi");
  await page.getByRole("button", { name: "Ajouter Thé vert à une playlist" }).click();
  const feuille = page.getByRole("dialog", { name: "Ajouter à une playlist" });
  await feuille.getByLabel("Nom de la nouvelle playlist").fill("Soir matcha");
  await feuille.getByRole("button", { name: "Créer" }).click();
  await expect(page.getByRole("status").getByText("Ajouté à « Soir matcha »")).toBeVisible();

  await page.goto("/#/bibliotheque");
  await page.getByRole("main").getByRole("link", { name: "Soir matcha" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Soir matcha" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Écouter Thé vert/ }).first()).toBeVisible();

  await page.getByRole("button", { name: "Supprimer la playlist" }).click();
  await page.getByRole("dialog", { name: "Supprimer la playlist « Soir matcha » ?" }).getByRole("button", { name: "Supprimer la playlist" }).click();
  await expect(page.getByText("Crée ta première playlist", { exact: true })).toBeVisible();
});

test("playlist_rechargement_conserveLesDonnees", async ({ page }) => {
  await page.goto("/#/bibliotheque");
  await page.getByRole("button", { name: "Nouvelle playlist" }).click();
  await page.getByLabel("Nom de la playlist").fill("Persistante");
  await page.getByRole("button", { name: "Enregistrer" }).click();

  await page.reload();

  await expect(page.getByRole("heading", { level: 1, name: "Persistante" })).toBeVisible();
});

test("accessibilite_bibliotheque_aucuneViolation", async ({ page }) => {
  await page.goto("/#/bibliotheque");
  await expect(page.getByRole("heading", { name: "Confidentialité" })).toBeVisible();

  await verifierAccessibilite(page);
});
