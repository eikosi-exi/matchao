import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const verifierAccessibilite = async (page: Page): Promise<void> => {
  const resultat = await new AxeBuilder({ page }).analyze();

  expect(resultat.violations.map((violation) => `${violation.id} : ${violation.help}`)).toEqual([]);
};

export const verifierAucunDebordementHorizontal = async (page: Page): Promise<void> => {
  const largeurs = await page.evaluate(() => ({
    contenu: document.documentElement.scrollWidth,
    fenetre: document.documentElement.clientWidth,
  }));

  expect(largeurs.contenu).toBeLessThanOrEqual(largeurs.fenetre);
};
