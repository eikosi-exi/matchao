import { describe, expect, it } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { melangerEnInversant } from "../../commun/tests/faux-objets";
import {
  FILE_VIDE,
  aUnSuivant,
  basculerAleatoire,
  changerRepetition,
  demarrerFile,
  morceauCourant,
  passerAuSuivant,
  revenirAuPrecedent,
  type FileLecture,
} from "./file-lecture";

const morceaux = MorceauFixtures.plusieurs(4);
const fileDe = (changements: Partial<FileLecture> = {}): FileLecture => ({
  ...demarrerFile(FILE_VIDE, { morceaux, depart: 0, aleatoire: false }, melangerEnInversant),
  ...changements,
});

describe("demarrerFile", () => {
  it("demarrerFile_listeVide_fileInchangee", () => {
    const file = demarrerFile(FILE_VIDE, { morceaux: [], depart: 0, aleatoire: false }, melangerEnInversant);

    expect(file).toBe(FILE_VIDE);
  });

  it("demarrerFile_sansAleatoire_positionSurLeDepart", () => {
    const file = demarrerFile(FILE_VIDE, { morceaux, depart: 2, aleatoire: false }, melangerEnInversant);

    expect(morceauCourant(file)?.id).toBe("m3");
    expect(file.morceaux).toEqual(morceaux);
  });

  it("demarrerFile_departHorsLimites_borneAuDernier", () => {
    const file = demarrerFile(FILE_VIDE, { morceaux, depart: 99, aleatoire: false }, melangerEnInversant);

    expect(morceauCourant(file)?.id).toBe("m4");
  });

  it("demarrerFile_aleatoire_departEnTeteEtResteMelange", () => {
    const file = demarrerFile(FILE_VIDE, { morceaux, depart: 1, aleatoire: true }, melangerEnInversant);

    expect(file.morceaux.map((morceau) => morceau.id)).toEqual(["m2", "m4", "m3", "m1"]);
    expect(file.position).toBe(0);
    expect(file.ordreOriginal).toEqual(morceaux);
  });
});

describe("passerAuSuivant", () => {
  it("passerAuSuivant_fileVide_aucuneAction", () => {
    expect(passerAuSuivant(FILE_VIDE, false).action).toBe("aucune");
  });

  it("passerAuSuivant_milieuDeFile_avanceEtLit", () => {
    const resultat = passerAuSuivant(fileDe(), false);

    expect(resultat.action).toBe("lire");
    expect(morceauCourant(resultat.file)?.id).toBe("m2");
  });

  it("passerAuSuivant_finAutomatiqueSansRepetition_arrete", () => {
    expect(passerAuSuivant(fileDe({ position: 3 }), true).action).toBe("arreter");
  });

  it("passerAuSuivant_finManuelleSansRepetition_aucuneAction", () => {
    expect(passerAuSuivant(fileDe({ position: 3 }), false).action).toBe("aucune");
  });

  it("passerAuSuivant_finAvecRepetitionTout_revientAuDebut", () => {
    const resultat = passerAuSuivant(fileDe({ position: 3, repetition: "tout" }), true);

    expect(resultat.action).toBe("lire");
    expect(resultat.file.position).toBe(0);
  });

  it("passerAuSuivant_automatiqueAvecRepetitionMorceau_recommence", () => {
    expect(passerAuSuivant(fileDe({ repetition: "morceau" }), true).action).toBe("recommencer");
  });

  it("passerAuSuivant_manuelAvecRepetitionMorceau_avance", () => {
    expect(passerAuSuivant(fileDe({ repetition: "morceau" }), false).file.position).toBe(1);
  });
});

describe("revenirAuPrecedent", () => {
  it("revenirAuPrecedent_fileVide_aucuneAction", () => {
    expect(revenirAuPrecedent(FILE_VIDE, 0).action).toBe("aucune");
  });

  it("revenirAuPrecedent_plusDeTroisSecondes_recommence", () => {
    expect(revenirAuPrecedent(fileDe({ position: 2 }), 10).action).toBe("recommencer");
  });

  it("revenirAuPrecedent_premierMorceau_recommence", () => {
    expect(revenirAuPrecedent(fileDe(), 1).action).toBe("recommencer");
  });

  it("revenirAuPrecedent_debutDeMorceau_reculeEtLit", () => {
    const resultat = revenirAuPrecedent(fileDe({ position: 2 }), 1);

    expect(resultat.action).toBe("lire");
    expect(resultat.file.position).toBe(1);
  });
});

describe("basculerAleatoire", () => {
  it("basculerAleatoire_fileVide_inverseLeDrapeau", () => {
    expect(basculerAleatoire(FILE_VIDE, melangerEnInversant).aleatoire).toBe(true);
  });

  it("basculerAleatoire_activation_garderLeMorceauCourantEnTete", () => {
    const file = basculerAleatoire(fileDe({ position: 1 }), melangerEnInversant);

    expect(file.aleatoire).toBe(true);
    expect(morceauCourant(file)?.id).toBe("m2");
    expect(file.position).toBe(0);
  });

  it("basculerAleatoire_desactivation_retrouveOrdreOriginal", () => {
    const melangee = basculerAleatoire(fileDe({ position: 2 }), melangerEnInversant);

    const file = basculerAleatoire(melangee, melangerEnInversant);

    expect(file.morceaux).toEqual(morceaux);
    expect(morceauCourant(file)?.id).toBe("m3");
  });
});

describe("changerRepetition", () => {
  it("changerRepetition_troisAppels_parcourtLeCycle", () => {
    const une = changerRepetition(fileDe());
    const deux = changerRepetition(une);
    const trois = changerRepetition(deux);

    expect([une.repetition, deux.repetition, trois.repetition]).toEqual(["tout", "morceau", "aucune"]);
  });
});

describe("aUnSuivant", () => {
  it("aUnSuivant_dernierSansRepetition_faux", () => {
    expect(aUnSuivant(fileDe({ position: 3 }))).toBe(false);
  });

  it("aUnSuivant_dernierAvecRepetitionTout_vrai", () => {
    expect(aUnSuivant(fileDe({ position: 3, repetition: "tout" }))).toBe(true);
  });
});
