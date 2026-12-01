import { describe, expect, it } from "vitest";
import { MorceauFixtures } from "../fixtures/catalogue-fixtures";
import { calculerDureeTotale, choisirPochetteGrande, retirerDoublons } from "./morceau";

describe("morceau", () => {
  it("calculerDureeTotale_plusieursMorceaux_additionneLesDurees", () => {
    expect(calculerDureeTotale(MorceauFixtures.plusieurs(3))).toBe(303);
  });

  it("choisirPochetteGrande_sansGrande_repliSurPetite", () => {
    expect(choisirPochetteGrande(MorceauFixtures.unMorceau({ pochetteGrande: undefined }))).toBe("https://images.test/m1-150.jpg");
  });

  it("retirerDoublons_identifiantsRepetes_garderLaPremiereOccurrence", () => {
    const morceaux = [MorceauFixtures.unMorceau({ titre: "A" }), MorceauFixtures.unMorceau({ titre: "B" })];

    expect(retirerDoublons(morceaux).map((morceau) => morceau.titre)).toEqual(["A"]);
  });
});
