import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CatalogueIndisponibleError } from "../../catalogue/domaine/catalogue-indisponible-error";
import { ArtisteFixtures, MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { FauxCatalogueRepository } from "../../catalogue/fixtures/faux-catalogue-repository";
import { useArtiste } from "./useArtiste";

describe("useArtiste", () => {
  it("charger_artisteEtDiscographie_etatSuccesComplet", async () => {
    const catalogue = new FauxCatalogueRepository({ artistes: [ArtisteFixtures.unArtiste()], discographie: MorceauFixtures.plusieurs(2) });

    const { result } = renderHook(() => useArtiste(catalogue, "a1"));

    await waitFor(() => {
      expect(result.current.statut).toBe("succes");
      if (result.current.statut === "succes") expect(result.current.discographie).toMatchObject({ estTerminee: true });
    });
  });

  it("charger_artisteInconnu_etatIntrouvable", async () => {
    const { result } = renderHook(() => useArtiste(new FauxCatalogueRepository(), "x9"));

    await waitFor(() => expect(result.current.statut).toBe("introuvable"));
  });

  it("charger_panne_etatErreurPuisNouvelEssai", async () => {
    const catalogue = new FauxCatalogueRepository({ erreur: new CatalogueIndisponibleError("service") });
    const { result } = renderHook(() => useArtiste(catalogue, "a1"));

    await waitFor(() => expect(result.current.statut).toBe("erreur"));
    act(() => {
      if (result.current.statut === "erreur") result.current.reessayer();
    });

    expect(result.current.statut).toBe("chargement");
  });
});
