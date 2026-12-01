import { describe, expect, it, vi } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { StockageIndisponibleError } from "../../commun/stockage/stockage";
import { FausseHorloge, FausseSynchronisation, FauxGenerateur, FauxStockage } from "../../commun/tests/faux-objets";
import { BibliothequePleineError } from "../domaine/bibliotheque-pleine-error";
import { MorceauDejaPresentError } from "../domaine/morceau-deja-present-error";
import { PlaylistIntrouvableError } from "../domaine/playlist-introuvable-error";
import { BibliothequeRepositoryLocale, CLE_BIBLIOTHEQUE } from "./bibliotheque-repository-locale";
import { CLE_ANCIEN_FORMAT } from "./migration-ancien-format";

const creer = (stockage = new FauxStockage(), synchronisation = new FausseSynchronisation()) => ({
  stockage,
  synchronisation,
  repository: new BibliothequeRepositoryLocale({ stockage, synchronisation, horloge: new FausseHorloge(), generateur: new FauxGenerateur() }),
});

const lireStocke = (stockage: FauxStockage): unknown => JSON.parse(stockage.getItem(CLE_BIBLIOTHEQUE) ?? "null");

describe("BibliothequeRepositoryLocale", () => {
  it("creerPlaylist_nomValide_enregistreEtNotifie", () => {
    const { repository, stockage } = creer();
    const abonne = vi.fn();
    repository.observer(abonne);

    const playlist = repository.creerPlaylist("Soir");

    expect(repository.lire().playlists).toEqual([playlist]);
    expect(lireStocke(stockage)).toMatchObject({ playlists: [{ nom: "Soir" }] });
    expect(abonne).toHaveBeenCalledTimes(1);
  });

  it("ajouterMorceau_dejaPresent_leveExceptionSansModifier", () => {
    const { repository } = creer();
    const { id } = repository.creerPlaylist("Soir");
    repository.ajouterMorceau(id, MorceauFixtures.unMorceau());

    expect(() => repository.ajouterMorceau(id, MorceauFixtures.unMorceau())).toThrow(MorceauDejaPresentError);
    expect(repository.lire().playlists[0]?.morceaux).toHaveLength(1);
  });

  it("ajouterMorceau_playlistInconnue_leveException", () => {
    expect(() => creer().repository.ajouterMorceau("inconnue", MorceauFixtures.unMorceau())).toThrow(PlaylistIntrouvableError);
  });

  it("renommerRetirerSupprimer_parcoursComplet_appliqueChaqueAction", () => {
    const { repository } = creer();
    const { id } = repository.creerPlaylist("Soir");
    repository.ajouterMorceau(id, MorceauFixtures.unMorceau());

    repository.renommerPlaylist(id, "Matin");
    repository.retirerMorceau(id, "m1");

    expect(repository.lire().playlists[0]).toMatchObject({ nom: "Matin", morceaux: [] });
    repository.supprimerPlaylist(id);
    expect(repository.lire().playlists).toEqual([]);
  });

  it("historique_ajoutPuisEffacement_metAJourLHistorique", () => {
    const { repository } = creer();

    repository.ajouterAHistorique(MorceauFixtures.unMorceau());
    expect(repository.lire().historique).toHaveLength(1);
    repository.effacerHistorique();

    expect(repository.lire().historique).toEqual([]);
  });

  it("toutEffacer_donneesPresentes_videMemoireEtStockage", () => {
    const { repository, stockage } = creer();
    repository.creerPlaylist("Soir");

    repository.toutEffacer();

    expect(repository.lire().playlists).toEqual([]);
    expect(stockage.getItem(CLE_BIBLIOTHEQUE)).toBeNull();
  });

  it("enregistrer_stockagePlein_leveStockageIndisponible", () => {
    const { repository, stockage } = creer();
    stockage.estPlein = true;

    expect(() => repository.creerPlaylist("Soir")).toThrow(StockageIndisponibleError);
  });

  it("creerPlaylist_limiteAtteinte_leveBibliothequePleine", () => {
    const { repository } = creer();
    for (let indice = 0; indice < 500; indice++) repository.creerPlaylist(`P${indice}`);

    expect(() => repository.creerPlaylist("Une de trop")).toThrow(BibliothequePleineError);
  });

  it("charger_donneesCorrompues_bibliothequeVide", () => {
    const stockage = new FauxStockage();
    stockage.setItem(CLE_BIBLIOTHEQUE, "{pas du json");

    expect(creer(stockage).repository.lire()).toEqual({ playlists: [], historique: [] });
  });

  it("charger_donneesAlterees_ignoreLesElementsInvalides", () => {
    const stockage = new FauxStockage();
    const morceauValide = MorceauFixtures.unMorceau();
    stockage.setItem(
      CLE_BIBLIOTHEQUE,
      JSON.stringify({
        playlists: [
          { id: "playlist-0001", nom: "<b>ok</b>", morceaux: [morceauValide, { ...morceauValide, pochette: "javascript:x" , id: "m2" }, { id: "../x" }] },
          { id: "!!", nom: "invalide" },
        ],
        historique: "pas une liste",
      }),
    );

    const { playlists, historique } = creer(stockage).repository.lire();

    expect(playlists).toHaveLength(1);
    expect(playlists[0]?.morceaux.map((morceau) => [morceau.id, morceau.pochette])).toEqual([
      ["m1", "https://images.test/m1-150.jpg"],
      ["m2", undefined],
    ]);
    expect(historique).toEqual([]);
  });

  it("charger_ancienFormat_migreLesPlaylistsEtLHistorique", () => {
    const stockage = new FauxStockage();
    stockage.setItem(
      CLE_ANCIEN_FORMAT,
      JSON.stringify({
        playlists: [
          {
            id: "2af0f5ad-e4e3-4ffd-aa83-7baa655d5913",
            name: "Chill du soir",
            createdAt: 10,
            updatedAt: 20,
            tracks: [{ id: "m1", title: "Roots", artistId: "a1", artistName: "LoFi DREL", artwork: null, duration: 192, genre: "Lo-Fi", plays: 5 }],
          },
        ],
        recent: [{ id: "m9", title: "Earl Grey", artistId: "a2", artistName: "Purrple Cat", duration: 183 }],
      }),
    );

    const { playlists, historique } = creer(stockage).repository.lire();

    expect(playlists[0]).toMatchObject({ nom: "Chill du soir", creeLe: 10, modifieLe: 20, morceaux: [{ titre: "Roots", artisteNom: "LoFi DREL" }] });
    expect(historique[0]?.titre).toBe("Earl Grey");
    expect(stockage.getItem(CLE_ANCIEN_FORMAT)).toBeNull();
  });

  it("charger_ancienFormatIllisible_ignoreSansPlanter", () => {
    const stockage = new FauxStockage();
    stockage.setItem(CLE_ANCIEN_FORMAT, "]]");

    expect(creer(stockage).repository.lire().playlists).toEqual([]);
  });

  it("synchronisation_changementDansUnAutreOnglet_rechargeSansReecrire", () => {
    const { repository, stockage, synchronisation } = creer();
    const ecritures = vi.spyOn(stockage, "setItem");
    stockage.valeurs.set(CLE_BIBLIOTHEQUE, JSON.stringify({ playlists: [{ id: "playlist-0042", nom: "Autre onglet", morceaux: [] }] }));

    synchronisation.simulerChangement(CLE_BIBLIOTHEQUE);

    expect(repository.lire().playlists[0]?.nom).toBe("Autre onglet");
    expect(ecritures).not.toHaveBeenCalled();
  });
});
