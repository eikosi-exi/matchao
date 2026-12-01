import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { creerEnvironnementTest, rendreAvecConteneur } from "../../commun/di/tests/avec-conteneur";
import { textes } from "../../commun/textes";
import { BarreLecteur } from "./BarreLecteur";
import { LecteurPleinEcran } from "./LecteurPleinEcran";

const morceaux = MorceauFixtures.plusieurs(3);

const lancer = () => {
  const environnement = creerEnvironnementTest();
  act(() => environnement.conteneur.lecteur.lancer(morceaux, 0));
  return environnement;
};

describe("BarreLecteur", () => {
  it("afficher_aucunMorceau_rienNEstAffiche", () => {
    rendreAvecConteneur(<BarreLecteur />);

    expect(screen.queryByRole("region", { name: textes.lecteur.region })).not.toBeInTheDocument();
  });

  it("afficher_morceauEnCours_titreEtCommandes", () => {
    rendreAvecConteneur(<BarreLecteur />, { environnement: lancer() });

    expect(screen.getByRole("region", { name: textes.lecteur.region })).toHaveTextContent("Morceau 1");
    expect(screen.getAllByRole("button", { name: textes.lecteur.pause }).length).toBeGreaterThan(0);
  });

  it("commandes_suivantEtPause_pilotentLeLecteur", async () => {
    const environnement = lancer();
    rendreAvecConteneur(<BarreLecteur />, { environnement });

    await userEvent.click(screen.getByRole("button", { name: textes.lecteur.suivant }));
    await userEvent.click(screen.getAllByRole("button", { name: textes.lecteur.pause })[0] ?? document.body);

    expect(screen.getByRole("region")).toHaveTextContent("Morceau 2");
    expect(environnement.sortie.estEnPause).toBe(true);
  });

  it("commandes_aleatoireEtRepetition_changentLEtat", async () => {
    const environnement = lancer();
    rendreAvecConteneur(<BarreLecteur />, { environnement });

    await userEvent.click(screen.getByRole("button", { name: textes.lecteur.aleatoire }));
    await userEvent.click(screen.getByRole("button", { name: textes.lecteur.repetition.aucune }));

    expect(screen.getByRole("button", { name: textes.lecteur.aleatoire })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: textes.lecteur.repetition.tout })).toBeInTheDocument();
  });

  it("volume_couperPuisRetablir_restaureLeVolume", async () => {
    const environnement = lancer();
    rendreAvecConteneur(<BarreLecteur />, { environnement });

    await userEvent.click(screen.getByRole("button", { name: textes.lecteur.couperSon }));
    expect(environnement.sortie.volume).toBe(0);
    await userEvent.click(screen.getByRole("button", { name: textes.lecteur.retablirSon }));

    expect(environnement.sortie.volume).toBe(0.5);
  });

  it("ajouter_boutonAjout_ouvreLaFeuilleDAjout", async () => {
    const { actions } = rendreAvecConteneur(<BarreLecteur />, { environnement: lancer() });

    await userEvent.click(screen.getByRole("button", { name: textes.morceau.ajouter("Morceau 1") }));

    expect(actions.ouvrirAjout).toHaveBeenCalledWith(morceaux[0]);
  });

  it("ouvrir_boutonMorceau_ouvreLeLecteurPleinEcran", async () => {
    const { actions } = rendreAvecConteneur(<BarreLecteur />, { environnement: lancer() });

    await userEvent.click(screen.getByRole("button", { name: new RegExp(`^${textes.lecteur.ouvrir}`) }));

    expect(actions.ouvrirLecteur).toHaveBeenCalled();
  });
});

describe("LecteurPleinEcran", () => {
  it("afficher_ouvertAvecMorceau_pochetteEtCommandes", () => {
    rendreAvecConteneur(<LecteurPleinEcran estOuvert onFermer={vi.fn()} />, { environnement: lancer() });

    expect(screen.getByRole("dialog", { name: textes.lecteur.enCours })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: textes.lecteur.pochette("Morceau 1") })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: textes.lecteur.position })).toBeInTheDocument();
  });

  it("afficher_ouvertSansMorceau_demandeLaFermeture", () => {
    const onFermer = vi.fn();

    rendreAvecConteneur(<LecteurPleinEcran estOuvert onFermer={onFermer} />);

    expect(onFermer).toHaveBeenCalled();
  });

  it("positionner_curseurDeplace_metAJourLaPositionAuRelachement", () => {
    const environnement = lancer();
    environnement.sortie.duree = 100;
    rendreAvecConteneur(<LecteurPleinEcran estOuvert onFermer={vi.fn()} />, { environnement });
    const curseur = screen.getByRole("slider", { name: textes.lecteur.position });

    fireEvent.change(curseur, { target: { value: "30" } });
    fireEvent.pointerUp(curseur);

    expect(environnement.sortie.position).toBe(30);
  });
});
