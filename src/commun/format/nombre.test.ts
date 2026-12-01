import { describe, expect, it } from "vitest";
import { accorder } from "./nombre";

describe("accorder", () => {
  it("accorder_unOuPlusieurs_choisitLaBonneForme", () => {
    const formes = { un: "titre", plusieurs: "titres" };

    expect([accorder(1, formes), accorder(2, formes)]).toEqual(["1 titre", "2 titres"]);
  });
});
