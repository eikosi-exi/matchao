import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { AUTRE_PAGE, creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { PlaylistPage } from "./PlaylistPage";

const preparer = (nombreMorceaux: number) => {
  const environnement = creerEnvironnementTest();
  const { bibliotheque } = environnement.conteneur;
  const { id } = bibliotheque.creerPlaylist("Soir");
  MorceauFixtures.plusieurs(nombreMorceaux).forEach((morceau) => bibliotheque.ajouterMorceau(id, morceau));
  return { environnement, id };
};

const rendre = (chemin: string, environnement = creerEnvironnementTest()) =>
  rendreAvecConteneur(<PlaylistPage />, { environnement, chemin, motif: "/playlist/:id" });

describe("PlaylistPage", () => {
  it("afficher_playlistInconnue_pageIntrouvable", () => {
    rendre("/playlist/playlist-9999");

    expect(screen.getByText(textes.playlist.introuvable)).toBeInTheDocument();
  });

  it("afficher_playlistVide_etatVideAvecLienRecherche", () => {
    const { environnement, id } = preparer(0);

    rendre(`/playlist/${id}`, environnement);

    expect(screen.getByText(textes.playlist.vide)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: textes.playlist.rechercher })).toHaveAttribute("href", "/recherche");
  });

  it("afficher_playlistRemplie_morceauxEtDuree", () => {
    const { environnement, id } = preparer(2);

    rendre(`/playlist/${id}`, environnement);

    expect(screen.getByRole("heading", { level: 1, name: "Soir" })).toBeInTheDocument();
    expect(screen.getByText("2 titres · 3 min")).toBeInTheDocument();
  });

  it("retirer_morceau_leRetireEtNotifie", async () => {
    const { environnement, id } = preparer(2);
    rendre(`/playlist/${id}`, environnement);

    await userEvent.click(screen.getByRole("button", { name: textes.morceau.retirer("Morceau 1") }));

    expect(environnement.conteneur.bibliotheque.lire().playlists[0]?.morceaux).toHaveLength(1);
    expect(environnement.conteneur.notifications.lire().at(-1)?.message).toBe(textes.playlist.morceauRetire);
  });

  it("renommer_nouveauNom_enregistreEtQuitteLEdition", async () => {
    const { environnement, id } = preparer(0);
    rendre(`/playlist/${id}?renommer=1`, environnement);
    const champ = screen.getByLabelText(textes.playlist.libelleNom);

    await userEvent.clear(champ);
    await userEvent.type(champ, "Matin{Enter}");

    expect(screen.getByRole("heading", { level: 1, name: "Matin" })).toBeInTheDocument();
  });

  it("renommer_nomVide_resteEnEditionEtSignale", async () => {
    const { environnement, id } = preparer(0);
    rendre(`/playlist/${id}?renommer=1`, environnement);

    await userEvent.clear(screen.getByLabelText(textes.playlist.libelleNom));
    await userEvent.click(screen.getByRole("button", { name: textes.playlist.enregistrer }));

    expect(screen.getByLabelText(textes.playlist.libelleNom)).toBeInTheDocument();
    expect(environnement.conteneur.notifications.lire().at(-1)?.message).toBe(textes.playlist.nomInvalide);
  });

  it("supprimer_confirmation_supprimeEtQuitteLaPage", async () => {
    const { environnement, id } = preparer(1);
    rendre(`/playlist/${id}`, environnement);

    await userEvent.click(screen.getByRole("button", { name: textes.playlist.supprimer }));
    const dialogue = screen.getByRole("dialog", { name: textes.playlist.confirmerSuppression("Soir") });
    await userEvent.click(within(dialogue).getByRole("button", { name: textes.playlist.supprimer }));

    expect(environnement.conteneur.bibliotheque.lire().playlists).toEqual([]);
    expect(screen.getByText(AUTRE_PAGE)).toBeInTheDocument();
  });
});
