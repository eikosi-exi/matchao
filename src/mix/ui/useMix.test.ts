import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CatalogueIndisponibleError } from "../../catalogue/domaine/catalogue-indisponible-error";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { FauxCatalogueRepository } from "../../catalogue/fixtures/faux-catalogue-repository";
import { useMix } from "./useMix";

describe("useMix", () => {
  it("charger_styleInconnu_etatIntrouvable", () => {
    const { result } = renderHook(() => useMix(new FauxCatalogueRepository(), "polka"));

    expect(result.current.statut).toBe("introuvable");
  });

  it("charger_styleConnu_etatSuccesAvecDuree", async () => {
    const catalogue = new FauxCatalogueRepository({ tendances: MorceauFixtures.plusieurs(2) });

    const { result } = renderHook(() => useMix(catalogue, "jazz"));

    await waitFor(() => expect(result.current).toMatchObject({ statut: "succes", dureeTotale: 201 }));
  });

  it("charger_panne_etatErreur", async () => {
    const catalogue = new FauxCatalogueRepository({ erreur: new CatalogueIndisponibleError("service") });

    const { result } = renderHook(() => useMix(catalogue, "jazz"));

    await waitFor(() => expect(result.current.statut).toBe("erreur"));
  });
});
