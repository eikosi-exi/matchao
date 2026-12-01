import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CatalogueIndisponibleError } from "../../catalogue/domaine/catalogue-indisponible-error";
import { ArtisteFixtures, MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { FauxCatalogueRepository, type DonneesFauxCatalogue } from "../../catalogue/fixtures/faux-catalogue-repository";
import { creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { ArtistePage } from "./ArtistePage";

const rendre = (donnees: DonneesFauxCatalogue, id = "a1") =>
  rendreAvecConteneur(<ArtistePage />, {
    environnement: creerEnvironnementTest(new FauxCatalogueRepository(donnees)),
    chemin: `/artiste/${id}`,
    motif: "/artiste/:id",
  });

describe("ArtistePage", () => {
  it("afficher_chargement_indicateurDeChargement", () => {
    rendre({ enAttente: true });

    expect(screen.getByRole("status")).toHaveTextContent(textes.etats.chargement);
  });

  it("afficher_artisteInconnu_pageIntrouvable", async () => {
    rendre({ artistes: [] }, "inconnu");

    expect(await screen.findByText(textes.artiste.introuvable)).toBeInTheDocument();
  });

  it("afficher_erreurReseau_messageDErreur", async () => {
    rendre({ erreur: new CatalogueIndisponibleError("connexion") });

    expect(await screen.findByText(textes.etats.connexion)).toBeInTheDocument();
  });

  it("afficher_artisteAvecDiscographie_toutesLesMusiques", async () => {
    rendre({ artistes: [ArtisteFixtures.unArtiste()], discographie: MorceauFixtures.plusieurs(3) });

    expect(await screen.findByRole("heading", { level: 1, name: "Kyoto Beats" })).toBeInTheDocument();
    expect(screen.getByText(textes.artiste.etiquetteVerifie)).toBeInTheDocument();
    expect(await screen.findAllByRole("button", { name: /^Écouter Morceau/ })).toHaveLength(3);
    expect(screen.getByRole("button", { name: textes.collection.toutEcouter })).toBeEnabled();
  });

  it("afficher_artisteSansMorceau_etatVide", async () => {
    rendre({ artistes: [ArtisteFixtures.unArtiste({ estVerifie: false })], discographie: [] });

    expect(await screen.findByText(textes.artiste.aucunMorceau)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: textes.collection.toutEcouter })).toBeDisabled();
  });
});
