import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { FeuilleAjoutPlaylist } from "./FeuilleAjoutPlaylist";

const morceau = MorceauFixtures.unMorceau();

describe("FeuilleAjoutPlaylist", () => {
  it("afficher_sansMorceau_dialogueFerme", () => {
    rendreAvecConteneur(<FeuilleAjoutPlaylist morceau={undefined} onFermer={vi.fn()} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("afficher_aucunePlaylist_proposeDeCreer", () => {
    rendreAvecConteneur(<FeuilleAjoutPlaylist morceau={morceau} onFermer={vi.fn()} />);

    const dialogue = screen.getByRole("dialog", { name: textes.ajout.titre });
    expect(within(dialogue).getByText(textes.ajout.aucunePlaylist)).toBeInTheDocument();
    expect(within(dialogue).getByLabelText(textes.ajout.libelleNouvelle)).toBeInTheDocument();
  });

  it("creer_nomSaisi_creeLaPlaylistAvecLeMorceauEtFerme", async () => {
    const onFermer = vi.fn();
    const { conteneur } = rendreAvecConteneur(<FeuilleAjoutPlaylist morceau={morceau} onFermer={onFermer} />);

    await userEvent.type(screen.getByLabelText(textes.ajout.libelleNouvelle), "Soir");
    await userEvent.click(screen.getByRole("button", { name: textes.ajout.creer }));

    expect(conteneur.bibliotheque.lire().playlists[0]).toMatchObject({ nom: "Soir", morceaux: [morceau] });
    expect(conteneur.notifications.lire().at(-1)?.message).toBe(textes.ajout.ajoute("Soir"));
    expect(onFermer).toHaveBeenCalled();
  });

  it("creer_nomVide_signaleSansFermer", async () => {
    const onFermer = vi.fn();
    const { conteneur } = rendreAvecConteneur(<FeuilleAjoutPlaylist morceau={morceau} onFermer={onFermer} />);

    await userEvent.click(screen.getByRole("button", { name: textes.ajout.creer }));

    expect(conteneur.notifications.lire().at(-1)?.message).toBe(textes.playlist.nomInvalide);
    expect(onFermer).not.toHaveBeenCalled();
  });

  it("ajouter_playlistContenantDejaLeMorceau_indiqueEtSignaleLeDoublon", async () => {
    const environnement = creerEnvironnementTest();
    const { id } = environnement.conteneur.bibliotheque.creerPlaylist("Soir");
    environnement.conteneur.bibliotheque.ajouterMorceau(id, morceau);
    rendreAvecConteneur(<FeuilleAjoutPlaylist morceau={morceau} onFermer={vi.fn()} />, { environnement });

    expect(screen.getByText(textes.ajout.contient)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Soir/ }));

    expect(environnement.conteneur.notifications.lire().at(-1)?.message).toBe(textes.ajout.dejaPresent("Soir"));
  });

  it("ajouter_playlistExistante_ajouteLeMorceau", async () => {
    const environnement = creerEnvironnementTest();
    environnement.conteneur.bibliotheque.creerPlaylist("Matin");
    rendreAvecConteneur(<FeuilleAjoutPlaylist morceau={morceau} onFermer={vi.fn()} />, { environnement });

    await userEvent.click(screen.getByRole("button", { name: /Matin/ }));

    expect(environnement.conteneur.bibliotheque.lire().playlists[0]?.morceaux).toEqual([morceau]);
  });

  it("fermer_boutonFermer_appelleOnFermer", async () => {
    const onFermer = vi.fn();
    rendreAvecConteneur(<FeuilleAjoutPlaylist morceau={morceau} onFermer={onFermer} />);

    await userEvent.click(screen.getByRole("button", { name: textes.dialogue.fermer }));

    expect(onFermer).toHaveBeenCalled();
  });
});
