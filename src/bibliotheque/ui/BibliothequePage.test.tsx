import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { AUTRE_PAGE, creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { BibliothequePage } from "./BibliothequePage";

describe("BibliothequePage", () => {
  it("afficher_aucunePlaylist_etatVideEtConfidentialite", () => {
    rendreAvecConteneur(<BibliothequePage />);

    expect(screen.getByText(textes.bibliotheque.vide)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: textes.bibliotheque.confidentialite })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: textes.bibliotheque.effacerHistorique })).toBeDisabled();
  });

  it("afficher_playlistsExistantes_cartesAvecNombreDeTitres", () => {
    const environnement = creerEnvironnementTest();
    const { id } = environnement.conteneur.bibliotheque.creerPlaylist("Soir");
    environnement.conteneur.bibliotheque.ajouterMorceau(id, MorceauFixtures.unMorceau());

    rendreAvecConteneur(<BibliothequePage />, { environnement });

    expect(screen.getByRole("link", { name: "Soir" })).toHaveAttribute("href", `/playlist/${id}`);
    expect(screen.getByText("1 titre · 3 min")).toBeInTheDocument();
  });

  it("nouvellePlaylist_clic_creeEtOuvreLaPlaylist", async () => {
    const { conteneur } = rendreAvecConteneur(<BibliothequePage />);

    await userEvent.click(screen.getByRole("button", { name: textes.bibliotheque.nouvellePlaylist }));

    expect(conteneur.bibliotheque.lire().playlists[0]?.nom).toBe(textes.bibliotheque.nomParDefaut(1));
    expect(screen.getByText(AUTRE_PAGE)).toBeInTheDocument();
  });

  it("toutEffacer_confirmation_videLaBibliotheque", async () => {
    const environnement = creerEnvironnementTest();
    environnement.conteneur.bibliotheque.creerPlaylist("Soir");
    rendreAvecConteneur(<BibliothequePage />, { environnement });

    await userEvent.click(screen.getByRole("button", { name: textes.bibliotheque.toutEffacer }));
    const dialogue = screen.getByRole("dialog", { name: textes.bibliotheque.confirmerToutEffacer });
    await userEvent.click(within(dialogue).getByRole("button", { name: textes.bibliotheque.toutEffacer }));

    expect(environnement.conteneur.bibliotheque.lire().playlists).toEqual([]);
    expect(environnement.conteneur.notifications.lire().at(-1)?.message).toBe(textes.bibliotheque.toutEfface);
  });

  it("effacerHistorique_historiquePresent_videLHistorique", async () => {
    const environnement = creerEnvironnementTest();
    environnement.conteneur.bibliotheque.ajouterAHistorique(MorceauFixtures.unMorceau());
    rendreAvecConteneur(<BibliothequePage />, { environnement });

    await userEvent.click(screen.getByRole("button", { name: textes.bibliotheque.effacerHistorique }));

    expect(environnement.conteneur.bibliotheque.lire().historique).toEqual([]);
  });
});
