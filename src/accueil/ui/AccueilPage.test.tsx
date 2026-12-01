import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CatalogueIndisponibleError } from "../../catalogue/domaine/catalogue-indisponible-error";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { FauxCatalogueRepository } from "../../catalogue/fixtures/faux-catalogue-repository";
import { creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { AccueilPage } from "./AccueilPage";

describe("AccueilPage", () => {
  it("afficher_chargementDesTendances_squeletteAccessible", () => {
    rendreAvecConteneur(<AccueilPage />, { environnement: creerEnvironnementTest(new FauxCatalogueRepository({ enAttente: true })) });

    expect(screen.getByRole("heading", { level: 1, name: textes.accueil.salutation("soir") })).toBeInTheDocument();
    expect(screen.getByLabelText(textes.etats.chargement)).toHaveAttribute("aria-busy", "true");
  });

  it("afficher_tendancesDisponibles_listeLesMorceauxEtLesMixes", async () => {
    const catalogue = new FauxCatalogueRepository({ tendances: MorceauFixtures.plusieurs(3) });

    rendreAvecConteneur(<AccueilPage />, { environnement: creerEnvironnementTest(catalogue) });

    expect(await screen.findByRole("button", { name: /^Écouter Morceau 2/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: textes.genres.titreMix("jazz") })).toBeInTheDocument();
  });

  it("afficher_catalogueIndisponible_messageEtNouvelEssai", async () => {
    const catalogue = new FauxCatalogueRepository({ erreur: new CatalogueIndisponibleError("connexion") });

    rendreAvecConteneur(<AccueilPage />, { environnement: creerEnvironnementTest(catalogue) });

    const alerte = await screen.findByRole("alert");
    expect(within(alerte).getByText(textes.etats.connexion)).toBeInTheDocument();
    expect(within(alerte).getByRole("button", { name: textes.etats.reessayer })).toBeInTheDocument();
  });

  it("ecouter_morceauDesTendances_apparaitDansLesEcoutesRecentes", async () => {
    const environnement = creerEnvironnementTest(new FauxCatalogueRepository({ tendances: MorceauFixtures.plusieurs(2) }));
    rendreAvecConteneur(<AccueilPage />, { environnement });

    await userEvent.click(await screen.findByRole("button", { name: /^Écouter Morceau 1/ }));

    expect(screen.getByRole("heading", { name: textes.accueil.recents })).toBeInTheDocument();
    expect(environnement.sortie.adresse).toBe("https://audio.test/m1");
  });
});
