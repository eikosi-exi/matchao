import { describe, expect, it } from "vitest";
import { FauxStockage } from "../../commun/tests/faux-objets";
import { CLE_VOLUME, PreferencesLecteurLocales, VOLUME_PAR_DEFAUT, borner } from "./preferences-lecteur";

describe("PreferencesLecteurLocales", () => {
  it("lireVolume_aucuneValeur_volumeParDefaut", () => {
    expect(new PreferencesLecteurLocales(new FauxStockage()).lireVolume()).toBe(VOLUME_PAR_DEFAUT);
  });

  it.each(["abc", "-1", "2"])("lireVolume_valeurInvalide%s_volumeParDefaut", (valeur) => {
    const stockage = new FauxStockage();
    stockage.setItem(CLE_VOLUME, valeur);

    expect(new PreferencesLecteurLocales(stockage).lireVolume()).toBe(VOLUME_PAR_DEFAUT);
  });

  it("enregistrerVolume_valeurHorsLimites_enregistreLaValeurBornee", () => {
    const stockage = new FauxStockage();
    const preferences = new PreferencesLecteurLocales(stockage);

    preferences.enregistrerVolume(4);

    expect(preferences.lireVolume()).toBe(1);
  });

  it("enregistrerVolume_stockagePlein_ignoreSansPlanter", () => {
    const stockage = new FauxStockage();
    stockage.estPlein = true;

    expect(() => new PreferencesLecteurLocales(stockage).enregistrerVolume(0.3)).not.toThrow();
  });

  it("borner_valeurs_resteDansLIntervalle", () => {
    expect([borner(-1, 0, 1), borner(0.4, 0, 1), borner(9, 0, 1)]).toEqual([0, 0.4, 1]);
  });
});
