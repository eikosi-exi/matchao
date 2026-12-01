import { useEffect, useSyncExternalStore } from "react";
import type { Morceau } from "../../catalogue/domaine/morceau";
import type { Notifications } from "../../commun/notifications/notifications";
import { textes } from "../../commun/textes";
import { morceauCourant } from "../domaine/file-lecture";
import type { EtatLecture, IncidentLecture, LecteurRepository } from "../donnees/lecteur-repository";

export const useEtatLecteur = <S>(lecteur: LecteurRepository, selectionner: (etat: EtatLecture) => S): S =>
  useSyncExternalStore(
    (abonne) => lecteur.observer(abonne),
    () => selectionner(lecteur.lire()),
  );

export const useMorceauCourant = (lecteur: LecteurRepository): Morceau | undefined =>
  useEtatLecteur(lecteur, (etat) => morceauCourant(etat.file));

export const useEstMorceauActif = (lecteur: LecteurRepository, morceauId: string): boolean =>
  useEtatLecteur(lecteur, (etat) => morceauCourant(etat.file)?.id === morceauId);

export const useEstMorceauEnLecture = (lecteur: LecteurRepository, morceauId: string): boolean =>
  useEtatLecteur(lecteur, (etat) => etat.estEnLecture && morceauCourant(etat.file)?.id === morceauId);

const MESSAGES_INCIDENTS = Object.freeze({
  morceauIndisponible: textes.lecteur.morceauIndisponible,
  lectureImpossible: textes.lecteur.lectureImpossible,
} satisfies Record<IncidentLecture, string>);

export const useIncidentsLecture = (lecteur: LecteurRepository, notifications: Notifications): void => {
  useEffect(
    () => lecteur.observerIncidents((incident) => notifications.publier(MESSAGES_INCIDENTS[incident])),
    [lecteur, notifications],
  );
};
