import { describe, expect, it } from "vitest";
import { ArtisteFixtures } from "../fixtures/catalogue-fixtures";
import { choisirPhotoGrande } from "./artiste";

describe("artiste", () => {
  it("choisirPhotoGrande_avecGrande_renvoieLaGrande", () => {
    expect(choisirPhotoGrande(ArtisteFixtures.unArtiste())).toBe("https://images.test/a1-480.jpg");
  });

  it("choisirPhotoGrande_sansGrande_repliSurPetite", () => {
    expect(choisirPhotoGrande(ArtisteFixtures.unArtiste({ photoGrande: undefined }))).toBe("https://images.test/a1-150.jpg");
  });
});
