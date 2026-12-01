import type { Morceau } from "../../catalogue/domaine/morceau";

export type ModeRepetition = "aucune" | "tout" | "morceau";
export type Melanger = <T>(elements: readonly T[]) => T[];

export type FileLecture = Readonly<{
  morceaux: readonly Morceau[];
  ordreOriginal: readonly Morceau[];
  position: number;
  aleatoire: boolean;
  repetition: ModeRepetition;
}>;

export type ActionLecture = "lire" | "recommencer" | "arreter" | "aucune";
export type ResultatDeplacement = Readonly<{ file: FileLecture; action: ActionLecture }>;

export type Demarrage = Readonly<{ morceaux: readonly Morceau[]; depart: number; aleatoire: boolean }>;

export const SEUIL_RETOUR_DEBUT = 3;
const ORDRE_REPETITION: readonly ModeRepetition[] = ["aucune", "tout", "morceau"];

export const FILE_VIDE: FileLecture = Object.freeze({
  morceaux: [],
  ordreOriginal: [],
  position: -1,
  aleatoire: false,
  repetition: "aucune",
});

export const morceauCourant = (file: FileLecture): Morceau | undefined => file.morceaux[file.position];

const placerEnTete = (premier: Morceau, autres: readonly Morceau[], melanger: Melanger): Morceau[] => [
  premier,
  ...melanger(autres.filter((morceau) => morceau.id !== premier.id)),
];

export const demarrerFile = (file: FileLecture, demarrage: Demarrage, melanger: Melanger): FileLecture => {
  const { morceaux, aleatoire } = demarrage;
  if (morceaux.length === 0) return file;
  const depart = Math.min(Math.max(demarrage.depart, 0), morceaux.length - 1);
  const choisi = morceaux[depart];
  if (choisi === undefined) return file;
  if (!aleatoire) return { ...file, morceaux, ordreOriginal: morceaux, position: depart, aleatoire };
  return { ...file, morceaux: placerEnTete(choisi, morceaux, melanger), ordreOriginal: morceaux, position: 0, aleatoire };
};

export const passerAuSuivant = (file: FileLecture, automatique: boolean): ResultatDeplacement => {
  if (file.morceaux.length === 0) return { file, action: "aucune" };
  if (automatique && file.repetition === "morceau") return { file, action: "recommencer" };
  if (file.position < file.morceaux.length - 1) return { file: { ...file, position: file.position + 1 }, action: "lire" };
  if (file.repetition === "tout") return { file: { ...file, position: 0 }, action: "lire" };
  return { file, action: automatique ? "arreter" : "aucune" };
};

export const revenirAuPrecedent = (file: FileLecture, secondesEcoulees: number): ResultatDeplacement => {
  if (file.morceaux.length === 0) return { file, action: "aucune" };
  if (secondesEcoulees > SEUIL_RETOUR_DEBUT || file.position <= 0) return { file, action: "recommencer" };
  return { file: { ...file, position: file.position - 1 }, action: "lire" };
};

export const basculerAleatoire = (file: FileLecture, melanger: Melanger): FileLecture => {
  const courant = morceauCourant(file);
  if (courant === undefined) return { ...file, aleatoire: !file.aleatoire };
  if (!file.aleatoire) return { ...file, aleatoire: true, morceaux: placerEnTete(courant, file.morceaux, melanger), position: 0 };
  const position = file.ordreOriginal.findIndex((morceau) => morceau.id === courant.id);
  return { ...file, aleatoire: false, morceaux: file.ordreOriginal, position: Math.max(position, 0) };
};

export const changerRepetition = (file: FileLecture): FileLecture => {
  const suivant = ORDRE_REPETITION[(ORDRE_REPETITION.indexOf(file.repetition) + 1) % ORDRE_REPETITION.length];
  return { ...file, repetition: suivant ?? "aucune" };
};

export const aUnSuivant = (file: FileLecture): boolean =>
  file.position < file.morceaux.length - 1 || file.repetition === "tout";
