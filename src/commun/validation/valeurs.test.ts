import { describe, expect, it } from "vitest";
import { lireAdresseHttps, lireEntierPositif, lireListe, lireTexte } from "./valeurs";

describe("valeurs", () => {
  it("lireAdresseHttps_protocoles_accepteSeulementHttps", () => {
    expect(["https://a.test/x", "http://a.test", "javascript:alert(1)", "pas une url", 4].map(lireAdresseHttps)).toEqual([
      "https://a.test/x",
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it("lireAdresseHttps_tropLongue_rejetee", () => {
    expect(lireAdresseHttps(`https://a.test/${"x".repeat(3000)}`)).toBeUndefined();
  });

  it("lireTexte_nonTexte_chaineVide", () => {
    expect([lireTexte(42, 10), lireTexte(" abcdef ", 3)]).toEqual(["", "abc"]);
  });

  it("lireEntierPositif_valeurs_entierOuZero", () => {
    expect([lireEntierPositif(3.7), lireEntierPositif(-1), lireEntierPositif(Infinity)]).toEqual([3, 0, 0]);
  });

  it("lireListe_nonTableau_listeVide", () => {
    expect(lireListe("x", () => 1)).toEqual([]);
  });
});
