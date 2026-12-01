import { describe, expect, it, vi } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { melangerEnInversant } from "../../commun/tests/faux-objets";
import { morceauCourant } from "../domaine/file-lecture";
import { FaussesPreferences, FausseSessionMedia, FausseSortieAudio } from "../fixtures/faux-lecteur";
import { LecteurRepositoryAudio } from "./lecteur-repository-audio";

const morceaux = MorceauFixtures.plusieurs(3);

const creer = () => {
  const sortie = new FausseSortieAudio();
  const session = new FausseSessionMedia();
  const preferences = new FaussesPreferences(0.5);
  const surMorceauLance = vi.fn();
  const lecteur = new LecteurRepositoryAudio({
    sortie,
    session,
    preferences,
    melanger: melangerEnInversant,
    adresseLecture: (id) => `https://audio.test/${id}`,
    surMorceauLance,
  });
  return { lecteur, sortie, session, preferences, surMorceauLance };
};

const idCourant = (lecteur: LecteurRepositoryAudio) => morceauCourant(lecteur.lire().file)?.id;

describe("LecteurRepositoryAudio", () => {
  it("construire_volumeEnregistre_appliqueALaSortie", () => {
    const { lecteur, sortie } = creer();

    expect([lecteur.lire().volume, sortie.volume]).toEqual([0.5, 0.5]);
  });

  it("lancer_listeDeMorceaux_chargeLitEtAjouteALHistorique", () => {
    const { lecteur, sortie, session, surMorceauLance } = creer();

    lecteur.lancer(morceaux, 1);

    expect(sortie.adresse).toBe("https://audio.test/m2");
    expect(lecteur.lire().estEnLecture).toBe(true);
    expect(session.affiche?.id).toBe("m2");
    expect(surMorceauLance).toHaveBeenCalledWith(morceaux[1]);
  });

  it("lancer_aleatoireDemande_melangeLaFile", () => {
    const { lecteur } = creer();

    lecteur.lancer(morceaux, 0, { aleatoire: true });

    expect(lecteur.lire().file.aleatoire).toBe(true);
    expect(lecteur.lire().file.morceaux.map((morceau) => morceau.id)).toEqual(["m1", "m3", "m2"]);
  });

  it("basculerLecture_enLecture_metEnPause", () => {
    const { lecteur, sortie } = creer();
    lecteur.lancer(morceaux, 0);

    lecteur.basculerLecture();

    expect(sortie.estEnPause).toBe(true);
    expect(lecteur.lire().estEnLecture).toBe(false);
  });

  it("basculerLecture_enPause_reprendLaLecture", () => {
    const { lecteur, sortie } = creer();
    lecteur.lancer(morceaux, 0);
    lecteur.basculerLecture();

    lecteur.basculerLecture();

    expect(sortie.estEnPause).toBe(false);
  });

  it("basculerLecture_sansMorceau_neFaitRien", () => {
    const { lecteur, sortie } = creer();

    lecteur.basculerLecture();

    expect(sortie.aUneSource).toBe(false);
  });

  it("suivantEtPrecedent_navigation_changeDeMorceau", () => {
    const { lecteur } = creer();
    lecteur.lancer(morceaux, 0);

    lecteur.suivant();
    expect(idCourant(lecteur)).toBe("m2");
    lecteur.precedent();

    expect(idCourant(lecteur)).toBe("m1");
  });

  it("precedent_apresTroisSecondes_recommenceLeMorceau", () => {
    const { lecteur, sortie } = creer();
    lecteur.lancer(morceaux, 1);
    sortie.position = 42;

    lecteur.precedent();

    expect(idCourant(lecteur)).toBe("m2");
    expect(sortie.position).toBe(0);
  });

  it("fin_dernierMorceauSansRepetition_arreteLaLecture", () => {
    const { lecteur, sortie } = creer();
    lecteur.lancer(morceaux, 2);

    sortie.emettre("fin");

    expect(lecteur.lire().estEnLecture).toBe(false);
    expect(lecteur.lire().position).toBe(0);
  });

  it("fin_repetitionMorceau_rejoueLeMemeMorceau", () => {
    const { lecteur, sortie } = creer();
    lecteur.lancer(morceaux, 0);
    lecteur.changerRepetition();
    lecteur.changerRepetition();
    sortie.position = 100;

    sortie.emettre("fin");

    expect(idCourant(lecteur)).toBe("m1");
    expect(sortie.position).toBe(0);
  });

  it("positionner_auDelaDeLaDuree_borneALaDuree", () => {
    const { lecteur, sortie } = creer();
    lecteur.lancer(morceaux, 0);
    sortie.duree = 120;

    lecteur.positionner(999);

    expect(sortie.position).toBe(120);
    lecteur.positionner(Number.NaN);
    expect(lecteur.lire().position).toBe(120);
  });

  it("reglerVolume_horsLimites_borneEtEnregistre", () => {
    const { lecteur, preferences } = creer();

    lecteur.reglerVolume(3);

    expect(lecteur.lire().volume).toBe(1);
    expect(preferences.volume).toBe(1);
  });

  it("basculerAleatoire_enCours_conserveLeMorceauCourant", () => {
    const { lecteur } = creer();
    lecteur.lancer(morceaux, 1);

    lecteur.basculerAleatoire();

    expect(idCourant(lecteur)).toBe("m2");
    expect(lecteur.lire().file.aleatoire).toBe(true);
  });

  it("evenementsSortie_progressionEtDuree_metAJourLEtat", () => {
    const { lecteur, sortie } = creer();
    lecteur.lancer(morceaux, 0);
    sortie.position = 12;
    sortie.duree = 200;

    sortie.emettre("progression");
    sortie.emettre("duree");
    sortie.emettre("attente");

    expect(lecteur.lire()).toMatchObject({ position: 12, duree: 200, estEnAttente: true });
    sortie.emettre("enCours");
    expect(lecteur.lire().estEnAttente).toBe(false);
  });

  it("erreur_morceauIndisponible_signaleEtPasseAuSuivant", () => {
    const { lecteur, sortie } = creer();
    const incident = vi.fn();
    lecteur.observerIncidents(incident);
    lecteur.lancer(morceaux, 0);

    sortie.emettre("erreur");

    expect(incident).toHaveBeenCalledWith("morceauIndisponible");
    expect(idCourant(lecteur)).toBe("m2");
  });

  it("erreur_dernierMorceau_signaleEtArrete", () => {
    const { lecteur, sortie } = creer();
    lecteur.lancer(morceaux, 2);

    sortie.emettre("erreur");

    expect(lecteur.lire().estEnLecture).toBe(false);
  });

  it("erreur_cinqEchecsConsecutifs_signaleLectureImpossible", () => {
    const { lecteur, sortie } = creer();
    const incident = vi.fn();
    lecteur.observerIncidents(incident);
    lecteur.lancer(MorceauFixtures.plusieurs(10), 0);

    for (let essai = 0; essai < 5; essai++) sortie.emettre("erreur");

    expect(incident).toHaveBeenLastCalledWith("lectureImpossible");
  });

  it("lire_refuseParLeNavigateur_repasseEnPause", async () => {
    const { lecteur, sortie } = creer();
    sortie.lectureRefusee = true;

    lecteur.lancer(morceaux, 0);
    await Promise.resolve();
    await Promise.resolve();

    expect(lecteur.lire().estEnLecture).toBe(false);
  });

  it("sessionMedia_commandesSysteme_pilotentLeLecteur", () => {
    const { lecteur, session, sortie } = creer();
    lecteur.lancer(morceaux, 0);

    session.commandes?.suivant();
    session.commandes?.mettreEnPause();
    session.commandes?.lire();
    session.commandes?.positionner(5);
    session.commandes?.precedent();

    expect(idCourant(lecteur)).toBe("m2");
    expect(sortie.estEnPause).toBe(false);
  });

  it("observerIncidents_desabonnement_neRecoitPlusRien", () => {
    const { lecteur, sortie } = creer();
    const incident = vi.fn();
    const desabonner = lecteur.observerIncidents(incident);
    lecteur.lancer(morceaux, 0);

    desabonner();
    sortie.emettre("erreur");

    expect(incident).not.toHaveBeenCalled();
  });
});
