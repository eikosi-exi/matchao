import { describe, expect, it } from "vitest";
import { CatalogueIndisponibleError } from "./catalogue-indisponible-error";
import { ElementIntrouvableError } from "./element-introuvable-error";

describe("erreurs", () => {
  it("CatalogueIndisponibleError_raison_estConservee", () => {
    expect(new CatalogueIndisponibleError("connexion").raison).toBe("connexion");
  });

  it("ElementIntrouvableError_identifiant_estConserve", () => {
    expect(new ElementIntrouvableError("x1").identifiant).toBe("x1");
  });
});
