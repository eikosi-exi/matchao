import { describe, expect, it } from "vitest";
import { LONGUEUR_MAXIMALE_RECHERCHE, estRechercheVide, normaliserRecherche } from "./recherche";

describe("recherche", () => {
  it("normaliserRecherche_controlesEtEspaces_nettoie", () => {
    expect(normaliserRecherche("  daft\u0000\tpunk  ")).toBe("daft punk");
  });

  it("normaliserRecherche_tropLongue_tronque", () => {
    expect(normaliserRecherche("a".repeat(500))).toHaveLength(LONGUEUR_MAXIMALE_RECHERCHE);
  });

  it("estRechercheVide_espacesSeulement_vrai", () => {
    expect(estRechercheVide("   ")).toBe(true);
  });
});
