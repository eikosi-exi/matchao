import { describe, expect, it } from "vitest";
import { ArtisteFixtures } from "../fixtures/catalogue-fixtures";
import { aDesMorceaux, choisirPhotoGrande } from "./artiste";

describe("artiste", () => {
  it("choisirPhotoGrande_avecGrande_renvoieLaGrande", () => {
    expect(choisirPhotoGrande(ArtisteFixtures.unArtiste())).toBe("https://images.test/a1-480.jpg");
  });

  it("choisirPhotoGrande_sansGrande_repliSurPetite", () => {
    expect(choisirPhotoGrande(ArtisteFixtures.unArtiste({ photoGrande: undefined }))).toBe("https://images.test/a1-150.jpg");
  });

  it("aDesMorceaux_sansMorceau_renvoieFaux", () => {
    expect(aDesMorceaux(ArtisteFixtures.unArtiste({ nombreMorceaux: 0 }))).toBe(false);
  });

  it("aDesMorceaux_avecMorceaux_renvoieVrai", () => {
    expect(aDesMorceaux(ArtisteFixtures.unArtiste())).toBe(true);
  });
});
