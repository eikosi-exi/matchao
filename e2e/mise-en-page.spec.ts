import { expect, test } from "@playwright/test";
import { simulerCatalogue } from "./outils/catalogue-simule";
import { verifierAucunDebordementHorizontal } from "./outils/verifications";

test.beforeEach(async ({ page }) => {
  await simulerCatalogue(page);
});

test("navigation_selonLaLargeur_barreBasRailOuBarreLaterale", async ({ page }, infos) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Navigation principale" });
  const boite = await navigation.boundingBox();
  const fenetre = page.viewportSize();
  if (boite === null || fenetre === null) throw new Error("Navigation non mesurable");

  if (infos.project.name.startsWith("compact")) {
    expect(boite.y + boite.height).toBeCloseTo(fenetre.height, 0);
    expect(boite.width).toBeCloseTo(fenetre.width, 0);
  } else {
    expect(boite.x).toBe(0);
    expect(boite.height).toBeGreaterThan(fenetre.height / 2);
  }
  const playlists = page.getByRole("region", { name: "Mes playlists" });
  await (infos.project.name === "expanded" ? expect(playlists).toBeVisible() : expect(playlists).toBeHidden());
});

test("lienEvitement_premiereTabulation_menerAuContenu", async ({ page }, infos) => {
  test.skip(infos.project.use.hasTouch === true, "Tabulation clavier vérifiée sur les écrans non tactiles");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.keyboard.press("Tab");
  const lien = page.getByRole("link", { name: "Aller au contenu" });
  await expect(lien).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("main")).toBeFocused();
});

test("largeurMinimale_320px_aucunDebordementHorizontal", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });

  for (const chemin of ["/", "/#/recherche?q=kyoto", "/#/artiste/a1", "/#/mix/hiphop", "/#/bibliotheque"]) {
    await page.goto(chemin);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await verifierAucunDebordementHorizontal(page);
  }
});

test("zoomTexte_130pourcent_aucunDebordement", async ({ page }) => {
  await page.goto("/#/mix/lofi");
  await expect(page.getByRole("button", { name: /^Écouter / }).first()).toBeVisible();

  await page.evaluate(() => {
    document.documentElement.style.fontSize = "130%";
  });

  await verifierAucunDebordementHorizontal(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("mouvementReduit_ouvertureDuLecteur_visibleSansAttente", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Écouter Thé vert/ }).first().click();

  await page.getByRole("button", { name: /^Ouvrir le lecteur/ }).click();

  await expect(page.getByRole("dialog", { name: "Lecture en cours" })).toBeVisible({ timeout: 100 });
});
