import { describe, expect, it } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import {
  BIBLIOTHEQUE_VIDE,
  NOMBRE_MAXIMAL_PLAYLISTS,
  TAILLE_HISTORIQUE,
  ajouterAHistorique,
  ajouterPlaylist,
  effacerHistorique,
  exigerPlaylist,
  remplacerPlaylist,
  supprimerPlaylist,
  trouverPlaylist,
} from "./bibliotheque";
import { BibliothequePleineError } from "./bibliotheque-pleine-error";
import { creerPlaylist } from "./playlist";
import { PlaylistIntrouvableError } from "./playlist-introuvable-error";

const playlist = (id: string) => creerPlaylist({ id, nom: id, maintenant: 1 });

describe("ajouterPlaylist", () => {
  it("ajouterPlaylist_bibliothequeVide_placeEnTete", () => {
    const bibliotheque = ajouterPlaylist(ajouterPlaylist(BIBLIOTHEQUE_VIDE, playlist("p-0000001")), playlist("p-0000002"));

    expect(bibliotheque.playlists.map((element) => element.id)).toEqual(["p-0000002", "p-0000001"]);
  });

  it("ajouterPlaylist_limiteAtteinte_leveException", () => {
    const pleine = { ...BIBLIOTHEQUE_VIDE, playlists: Array.from({ length: NOMBRE_MAXIMAL_PLAYLISTS }, (_, i) => playlist(`p-${i}0000000`)) };

    expect(() => ajouterPlaylist(pleine, playlist("p-nouvelle"))).toThrow(BibliothequePleineError);
  });
});

describe("trouverPlaylist", () => {
  it("trouverPlaylist_absente_indefini", () => {
    expect(trouverPlaylist(BIBLIOTHEQUE_VIDE, "inconnue")).toBeUndefined();
  });

  it("exigerPlaylist_absente_leveException", () => {
    expect(() => exigerPlaylist(BIBLIOTHEQUE_VIDE, "inconnue")).toThrow(PlaylistIntrouvableError);
  });

  it("exigerPlaylist_presente_laRenvoie", () => {
    const bibliotheque = ajouterPlaylist(BIBLIOTHEQUE_VIDE, playlist("p-0000001"));

    expect(exigerPlaylist(bibliotheque, "p-0000001").id).toBe("p-0000001");
  });
});

describe("remplacerPlaylist", () => {
  it("remplacerPlaylist_presente_remplaceSeulementCelleCi", () => {
    const bibliotheque = ajouterPlaylist(ajouterPlaylist(BIBLIOTHEQUE_VIDE, playlist("p-0000001")), playlist("p-0000002"));

    const modifiee = remplacerPlaylist(bibliotheque, { ...playlist("p-0000001"), nom: "Nouveau" });

    expect(modifiee.playlists.map((element) => element.nom)).toEqual(["p-0000002", "Nouveau"]);
  });
});

describe("supprimerPlaylist", () => {
  it("supprimerPlaylist_presente_laRetire", () => {
    const bibliotheque = ajouterPlaylist(BIBLIOTHEQUE_VIDE, playlist("p-0000001"));

    expect(supprimerPlaylist(bibliotheque, "p-0000001").playlists).toHaveLength(0);
  });
});

describe("historique", () => {
  it("ajouterAHistorique_morceauDejaEcoute_remonteEnTeteSansDoublon", () => {
    const premier = MorceauFixtures.unMorceau({ id: "m1" });
    const second = MorceauFixtures.unMorceau({ id: "m2" });

    const bibliotheque = ajouterAHistorique(ajouterAHistorique(ajouterAHistorique(BIBLIOTHEQUE_VIDE, premier), second), premier);

    expect(bibliotheque.historique.map((morceau) => morceau.id)).toEqual(["m1", "m2"]);
  });

  it("ajouterAHistorique_auDelaDeLaLimite_conserveLesPlusRecents", () => {
    const bibliotheque = MorceauFixtures.plusieurs(TAILLE_HISTORIQUE + 5).reduce(ajouterAHistorique, BIBLIOTHEQUE_VIDE);

    expect(bibliotheque.historique).toHaveLength(TAILLE_HISTORIQUE);
    expect(bibliotheque.historique[0]?.id).toBe(`m${TAILLE_HISTORIQUE + 5}`);
  });

  it("effacerHistorique_historiqueRempli_videLHistorique", () => {
    const bibliotheque = ajouterAHistorique(BIBLIOTHEQUE_VIDE, MorceauFixtures.unMorceau());

    expect(effacerHistorique(bibliotheque).historique).toEqual([]);
  });
});
