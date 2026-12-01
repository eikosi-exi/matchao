import { describe, expect, it, vi } from "vitest";
import { AudiusFixtures } from "../fixtures/catalogue-fixtures";
import { CatalogueIndisponibleError } from "../domaine/catalogue-indisponible-error";
import { ElementIntrouvableError } from "../domaine/element-introuvable-error";
import { trouverGenre } from "../domaine/genre";
import { CatalogueRepositoryAudius, type Requeter } from "./catalogue-repository-audius";

const reponseJson = (corps: unknown, statut = 200): Response =>
  new Response(JSON.stringify(corps), { status: statut, headers: { "content-type": "application/json" } });

const creerRepository = (requeter: Requeter, maintenant = () => 0) => new CatalogueRepositoryAudius(requeter, maintenant);
const signal = () => new AbortController().signal;

describe("CatalogueRepositoryAudius", () => {
  it("rechercherMorceaux_reponseValide_convertitEtFiltreLesInvalides", async () => {
    const requeter = vi.fn<Requeter>().mockResolvedValue(
      reponseJson({ data: [AudiusFixtures.unMorceauBrut(), { id: "../pirate" }, AudiusFixtures.unMorceauBrut({ id: "m2", is_streamable: false })] }),
    );

    const morceaux = await creerRepository(requeter).rechercherMorceaux("thé", signal());

    expect(morceaux.map((morceau) => morceau.id)).toEqual(["m1"]);
    expect(requeter.mock.calls[0]?.[0]).toContain("query=th%C3%A9");
    expect(requeter.mock.calls[0]?.[1]).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer" });
  });

  it("rechercherMorceaux_rechercheVide_aucuneRequete", async () => {
    const requeter = vi.fn<Requeter>();

    const morceaux = await creerRepository(requeter).rechercherMorceaux("   ", signal());

    expect(morceaux).toEqual([]);
    expect(requeter).not.toHaveBeenCalled();
  });

  it("rechercherArtistes_reponseValide_convertitLesArtistes", async () => {
    const requeter = vi.fn<Requeter>().mockResolvedValue(reponseJson({ data: [AudiusFixtures.unArtisteBrut()] }));

    const artistes = await creerRepository(requeter).rechercherArtistes("kyoto", signal());

    expect(artistes[0]?.nom).toBe("Kyoto Beats");
  });

  it("rechercherArtistes_compteSansMorceau_estIgnore", async () => {
    const vide = AudiusFixtures.unArtisteBrut({ id: "a2", name: "Compte vide", track_count: 0 });
    const requeter = vi.fn<Requeter>().mockResolvedValue(reponseJson({ data: [vide, AudiusFixtures.unArtisteBrut()] }));

    const artistes = await creerRepository(requeter).rechercherArtistes("kyoto", signal());

    expect(artistes.map((artiste) => artiste.id)).toEqual(["a1"]);
  });

  it("rechercherArtistes_rechercheVide_aucuneRequete", async () => {
    const requeter = vi.fn<Requeter>();

    expect(await creerRepository(requeter).rechercherArtistes("", signal())).toEqual([]);
  });

  it("listerTendances_avecGenre_transmetLaSourceDuGenre", async () => {
    const requeter = vi.fn<Requeter>().mockResolvedValue(reponseJson({ data: [] }));

    await creerRepository(requeter).listerTendances(trouverGenre("rnb"), signal());

    expect(requeter.mock.calls[0]?.[0]).toContain("genre=R%26B%2FSoul");
  });

  it("listerTendances_deuxAppelsRapproches_utiliseLeCache", async () => {
    const requeter = vi.fn<Requeter>().mockImplementation(() => Promise.resolve(reponseJson({ data: [] })));
    const repository = creerRepository(requeter);

    await repository.listerTendances(undefined, signal());
    await repository.listerTendances(undefined, signal());

    expect(requeter).toHaveBeenCalledTimes(1);
  });

  it("listerTendances_cacheExpire_relanceLaRequete", async () => {
    let instant = 0;
    const requeter = vi.fn<Requeter>().mockImplementation(() => Promise.resolve(reponseJson({ data: [] })));
    const repository = creerRepository(requeter, () => instant);

    await repository.listerTendances(undefined, signal());
    instant = 10 * 60_000;
    await repository.listerTendances(undefined, signal());

    expect(requeter).toHaveBeenCalledTimes(2);
  });

  it("trouverArtiste_identifiantInvalide_leveIntrouvableSansRequete", async () => {
    const requeter = vi.fn<Requeter>();

    await expect(creerRepository(requeter).trouverArtiste("../admin", signal())).rejects.toBeInstanceOf(ElementIntrouvableError);
    expect(requeter).not.toHaveBeenCalled();
  });

  it("trouverArtiste_statut404_leveIntrouvable", async () => {
    const requeter = vi.fn<Requeter>().mockResolvedValue(reponseJson({}, 404));

    await expect(creerRepository(requeter).trouverArtiste("a1", signal())).rejects.toBeInstanceOf(ElementIntrouvableError);
  });

  it("trouverArtiste_donneesInvalides_leveIntrouvable", async () => {
    const requeter = vi.fn<Requeter>().mockResolvedValue(reponseJson({ data: { id: "a1", name: "" } }));

    await expect(creerRepository(requeter).trouverArtiste("a1", signal())).rejects.toBeInstanceOf(ElementIntrouvableError);
  });

  it("trouverArtiste_erreurServeur_leveIndisponibleService", async () => {
    const requeter = vi.fn<Requeter>().mockResolvedValue(reponseJson({}, 500));

    await expect(creerRepository(requeter).trouverArtiste("a1", signal())).rejects.toMatchObject({ raison: "service" });
  });

  it("trouverArtiste_reponseNonJson_leveIndisponibleReponse", async () => {
    const requeter = vi.fn<Requeter>().mockResolvedValue(new Response("<html>", { headers: { "content-type": "text/html" } }));

    await expect(creerRepository(requeter).trouverArtiste("a1", signal())).rejects.toMatchObject({ raison: "reponse" });
  });

  it("trouverArtiste_corpsNonObjet_leveIndisponibleReponse", async () => {
    const requeter = vi.fn<Requeter>().mockResolvedValue(reponseJson([1, 2]));

    await expect(creerRepository(requeter).trouverArtiste("a1", signal())).rejects.toBeInstanceOf(CatalogueIndisponibleError);
  });

  it("trouverArtiste_reseauEnPanne_leveIndisponibleConnexion", async () => {
    const requeter = vi.fn<Requeter>().mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(creerRepository(requeter).trouverArtiste("a1", signal())).rejects.toMatchObject({ raison: "connexion" });
  });

  it("trouverArtiste_annuleParLAppelant_propageLAnnulation", async () => {
    const controleur = new AbortController();
    const requeter = vi.fn<Requeter>().mockImplementation(() => {
      controleur.abort();
      return Promise.reject(new DOMException("annulé", "AbortError"));
    });

    await expect(creerRepository(requeter).trouverArtiste("a1", controleur.signal)).rejects.toBeInstanceOf(DOMException);
  });

  it("listerMorceauxArtiste_plusieursPages_chargeToutEtSignaleChaquePage", async () => {
    const pagePleine = Array.from({ length: 100 }, (_, indice) => AudiusFixtures.unMorceauBrut({ id: `p1m${indice}` }));
    const requeter = vi
      .fn<Requeter>()
      .mockResolvedValueOnce(reponseJson({ data: pagePleine }))
      .mockResolvedValueOnce(reponseJson({ data: [AudiusFixtures.unMorceauBrut({ id: "dernier" })] }));
    const suivi = vi.fn();

    const morceaux = await creerRepository(requeter).listerMorceauxArtiste("a1", suivi, signal());

    expect(morceaux).toHaveLength(101);
    expect(suivi).toHaveBeenCalledTimes(2);
    expect(requeter.mock.calls[1]?.[0]).toContain("offset=100");
  });

  it("adresseLecture_identifiantValide_construitLAdresseDeFlux", () => {
    expect(creerRepository(vi.fn<Requeter>()).adresseLecture("m1")).toBe("https://api.audius.co/v1/tracks/m1/stream?app_name=matchao");
  });
});
