import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CatalogueIndisponibleError } from "../../catalogue/domaine/catalogue-indisponible-error";
import { ArtisteFixtures, MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { FauxCatalogueRepository } from "../../catalogue/fixtures/faux-catalogue-repository";
import { useRecherche } from "./useRecherche";

describe("useRecherche", () => {
  it("rechercher_texteVide_etatInvitation", () => {
    const { result } = renderHook(() => useRecherche(new FauxCatalogueRepository(), "   "));

    expect(result.current.statut).toBe("invitation");
  });

  it("rechercher_aucunResultat_etatVideAvecLaRecherche", async () => {
    const { result } = renderHook(() => useRecherche(new FauxCatalogueRepository(), " zzz "));

    await waitFor(() => expect(result.current).toEqual({ statut: "vide", recherche: "zzz" }));
  });

  it("rechercher_resultats_etatSucces", async () => {
    const catalogue = new FauxCatalogueRepository({ artistes: [ArtisteFixtures.unArtiste()], morceaux: MorceauFixtures.plusieurs(1) });

    const { result } = renderHook(() => useRecherche(catalogue, "kyoto"));

    await waitFor(() => expect(result.current.statut).toBe("succes"));
  });

  it("rechercher_catalogueEnPanne_etatErreur", async () => {
    const catalogue = new FauxCatalogueRepository({ erreur: new CatalogueIndisponibleError("connexion") });

    const { result } = renderHook(() => useRecherche(catalogue, "kyoto"));

    await waitFor(() => expect(result.current.statut).toBe("erreur"));
  });
});
