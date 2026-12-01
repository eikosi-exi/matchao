import { describe, expect, it } from "vitest";
import { MelangeurAleatoire } from "./melangeur";

describe("MelangeurAleatoire", () => {
  it("melanger_liste_conserveTousLesElements", () => {
    const melangeur = new MelangeurAleatoire(crypto);

    expect([...melangeur.melanger([1, 2, 3, 4, 5])].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
