import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { creerEnvironnementTest } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { PlaylistPleineError } from "../domaine/playlist-pleine-error";
import { useAjoutPlaylist } from "./useAjoutPlaylist";
import { useBibliotheque } from "./useBibliotheque";
import { usePlaylist } from "./usePlaylist";

describe("useBibliotheque", () => {
  it("creerPlaylist_sansNom_utiliseLeNomParDefaut", () => {
    const { conteneur } = creerEnvironnementTest();
    const { result } = renderHook(() => useBibliotheque(conteneur));

    act(() => {
      result.current.creerPlaylist();
    });

    expect(result.current.playlists[0]?.nom).toBe(textes.bibliotheque.nomParDefaut(1));
  });

  it("creerPlaylist_stockagePlein_signaleEtRenvoieIndefini", () => {
    const { conteneur, stockage } = creerEnvironnementTest();
    stockage.estPlein = true;
    const { result } = renderHook(() => useBibliotheque(conteneur));

    let creee: unknown = "non appelé";
    act(() => {
      creee = result.current.creerPlaylist("Soir");
    });

    expect(creee).toBeUndefined();
    expect(conteneur.notifications.lire().at(-1)?.message).toBe(textes.stockage.plein);
  });
});

describe("usePlaylist", () => {
  it("lire_playlistInconnue_etatIntrouvable", () => {
    const { conteneur } = creerEnvironnementTest();

    const { result } = renderHook(() => usePlaylist(conteneur, "inconnue"));

    expect(result.current.statut).toBe("introuvable");
  });

  it("renommer_nomValide_renvoieVrai", () => {
    const { conteneur } = creerEnvironnementTest();
    const { id } = conteneur.bibliotheque.creerPlaylist("Soir");
    const { result } = renderHook(() => usePlaylist(conteneur, id));

    let resultat = false;
    act(() => {
      if (result.current.statut === "contenu") resultat = result.current.actions.renommer("Matin");
    });

    expect(resultat).toBe(true);
    expect(result.current).toMatchObject({ statut: "contenu", playlist: { nom: "Matin" } });
  });
});

describe("useAjoutPlaylist", () => {
  it("choix_playlistContenantLeMorceau_estMarquee", () => {
    const { conteneur } = creerEnvironnementTest();
    const morceau = MorceauFixtures.unMorceau();
    const { id } = conteneur.bibliotheque.creerPlaylist("Soir");
    conteneur.bibliotheque.ajouterMorceau(id, morceau);

    const { result } = renderHook(() => useAjoutPlaylist(conteneur, morceau));

    expect(result.current.choix[0]?.contientDeja).toBe(true);
  });

  it("ajouter_playlistPleine_signaleLaLimite", () => {
    const { conteneur } = creerEnvironnementTest();
    conteneur.bibliotheque.creerPlaylist("Soir");
    vi.spyOn(conteneur.bibliotheque, "ajouterMorceau").mockImplementation(() => {
      throw new PlaylistPleineError();
    });
    const { result } = renderHook(() => useAjoutPlaylist(conteneur, MorceauFixtures.unMorceau({ id: "nouveau" })));

    act(() => {
      const choix = result.current.choix[0];
      if (choix !== undefined) result.current.ajouter(choix.playlist);
    });

    expect(conteneur.notifications.lire().at(-1)?.message).toBe(textes.ajout.pleine);
  });
});
