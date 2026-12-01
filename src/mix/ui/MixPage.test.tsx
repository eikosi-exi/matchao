import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CatalogueIndisponibleError } from "../../catalogue/domaine/catalogue-indisponible-error";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { FauxCatalogueRepository, type DonneesFauxCatalogue } from "../../catalogue/fixtures/faux-catalogue-repository";
import { creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { morceauCourant } from "../../lecteur/domaine/file-lecture";
import { MixPage } from "./MixPage";

const rendre = (slug: string, donnees: DonneesFauxCatalogue = {}) => {
  const catalogue = new FauxCatalogueRepository(donnees);
  const rendu = rendreAvecConteneur(<MixPage />, {
    environnement: creerEnvironnementTest(catalogue),
    chemin: `/mix/${slug}`,
    motif: "/mix/:slug",
  });
  return { ...rendu, catalogue };
};

describe("MixPage", () => {
  it("afficher_styleInconnu_pageIntrouvable", () => {
    rendre("polka");

    expect(screen.getByRole("heading", { name: textes.introuvable.titre })).toBeInTheDocument();
  });

  it("afficher_chargement_titreEtSquelette", () => {
    rendre("jazz", { enAttente: true });

    expect(screen.getByRole("heading", { level: 1, name: textes.genres.titreMix("jazz") })).toBeInTheDocument();
    expect(screen.getByLabelText(textes.etats.chargement)).toBeInTheDocument();
  });

  it("afficher_erreur_messageDErreur", async () => {
    rendre("jazz", { erreur: new CatalogueIndisponibleError("reponse") });

    expect(await screen.findByText(textes.etats.reponse)).toBeInTheDocument();
  });

  it("afficher_tendancesDuStyle_demandeLeBonGenre", async () => {
    const { catalogue } = rendre("rnb", { tendances: MorceauFixtures.plusieurs(2) });

    expect(await screen.findByText("2 titres · 3 min")).toBeInTheDocument();
    expect(catalogue.genresDemandes[0]?.source).toBe("R&B/Soul");
  });

  it("aleatoire_clic_lanceUneLectureMelangee", async () => {
    const { conteneur } = rendre("house", { tendances: MorceauFixtures.plusieurs(3) });
    await screen.findByText("3 titres · 5 min");

    await userEvent.click(screen.getByRole("button", { name: textes.collection.aleatoire }));

    expect(conteneur.lecteur.lire().file.aleatoire).toBe(true);
    expect(morceauCourant(conteneur.lecteur.lire().file)).toBeDefined();
  });
});
