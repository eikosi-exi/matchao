import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AUTRE_PAGE, creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { NavigationPrincipale } from "./NavigationPrincipale";

describe("NavigationPrincipale", () => {
  it("afficher_pageAccueil_lienActifMarque", () => {
    rendreAvecConteneur(<NavigationPrincipale />);

    expect(screen.getByRole("navigation", { name: textes.application.navigationPrincipale })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: textes.navigation.accueil })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: textes.navigation.recherche })).not.toHaveAttribute("aria-current");
  });

  it("afficher_playlistsExistantes_lesListe", () => {
    const environnement = creerEnvironnementTest();
    const { id } = environnement.conteneur.bibliotheque.creerPlaylist("Soir");

    rendreAvecConteneur(<NavigationPrincipale />, { environnement });

    expect(screen.getByRole("link", { name: "Soir" })).toHaveAttribute("href", `/playlist/${id}`);
  });

  it("creerPlaylist_bouton_creeEtNavigue", async () => {
    const { conteneur } = rendreAvecConteneur(<NavigationPrincipale />);

    await userEvent.click(screen.getByRole("button", { name: textes.navigation.creerPlaylist }));

    expect(conteneur.bibliotheque.lire().playlists).toHaveLength(1);
    expect(screen.getByText(AUTRE_PAGE)).toBeInTheDocument();
  });
});
