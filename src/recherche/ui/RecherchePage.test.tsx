import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CatalogueIndisponibleError } from "../../catalogue/domaine/catalogue-indisponible-error";
import { ArtisteFixtures, MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { FauxCatalogueRepository, type DonneesFauxCatalogue } from "../../catalogue/fixtures/faux-catalogue-repository";
import { creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { RecherchePage } from "./RecherchePage";

const rendre = (chemin: string, donnees: DonneesFauxCatalogue = {}) =>
  rendreAvecConteneur(<RecherchePage />, {
    environnement: creerEnvironnementTest(new FauxCatalogueRepository(donnees)),
    chemin,
    motif: "/recherche",
  });

describe("RecherchePage", () => {
  it("afficher_sansRecherche_proposeLesStyles", () => {
    rendre("/recherche");

    expect(screen.getByLabelText(textes.recherche.libelleChamp)).toHaveValue("");
    expect(screen.getByRole("heading", { name: textes.recherche.parcourir })).toBeInTheDocument();
  });

  it("afficher_rechercheEnCours_squelette", () => {
    rendre("/recherche?q=jazz", { enAttente: true });

    expect(screen.getByLabelText(textes.recherche.libelleChamp)).toHaveValue("jazz");
    expect(screen.getByLabelText(textes.etats.chargement)).toBeInTheDocument();
  });

  it("afficher_aucunResultat_messageVide", async () => {
    rendre("/recherche?q=zzz");

    expect(await screen.findByText(textes.recherche.aucunResultat("zzz"))).toBeInTheDocument();
  });

  it("afficher_resultats_artistesEtTitres", async () => {
    rendre("/recherche?q=kyoto", { artistes: [ArtisteFixtures.unArtiste()], morceaux: MorceauFixtures.plusieurs(2) });

    expect(await screen.findByRole("heading", { name: textes.recherche.artistes })).toBeInTheDocument();
    const artistes = screen.getByRole("region", { name: textes.recherche.artistes });
    expect(within(artistes).getByRole("link", { name: "Kyoto Beats" })).toHaveAttribute("href", "/artiste/a1");
    expect(screen.getByRole("heading", { name: textes.recherche.morceaux })).toBeInTheDocument();
  });

  it("afficher_erreur_messageDErreur", async () => {
    rendre("/recherche?q=kyoto", { erreur: new CatalogueIndisponibleError("service") });

    expect(await screen.findByText(textes.etats.service)).toBeInTheDocument();
  });

  it("effacer_texteSaisi_videLeChamp", async () => {
    rendre("/recherche?q=jazz", { enAttente: true });

    await userEvent.click(screen.getByRole("button", { name: textes.recherche.effacer }));

    expect(screen.getByLabelText(textes.recherche.libelleChamp)).toHaveValue("");
    expect(screen.getByLabelText(textes.recherche.libelleChamp)).toHaveFocus();
  });
});
