import type { Morceau } from "../../catalogue/domaine/morceau";
import type { Abonne, Desabonnement } from "../../commun/etat/source-observable";
import type { FileLecture } from "../domaine/file-lecture";

export type EtatLecture = Readonly<{
  file: FileLecture;
  estEnLecture: boolean;
  estEnAttente: boolean;
  position: number;
  duree: number;
  volume: number;
}>;

export type IncidentLecture = "morceauIndisponible" | "lectureImpossible";

export type OptionsLancement = Readonly<{ aleatoire?: boolean }>;

export interface LecteurRepository {
  lire(): EtatLecture;
  observer(abonne: Abonne): Desabonnement;
  observerIncidents(rappel: (incident: IncidentLecture) => void): Desabonnement;
  lancer(morceaux: readonly Morceau[], depart: number, options?: OptionsLancement): void;
  basculerLecture(): void;
  suivant(): void;
  precedent(): void;
  positionner(secondes: number): void;
  reglerVolume(volume: number): void;
  basculerAleatoire(): void;
  changerRepetition(): void;
}
