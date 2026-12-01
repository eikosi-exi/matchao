import { useSyncExternalStore } from "react";
import type { Notifications } from "../../commun/notifications/notifications";
import { StockageIndisponibleError } from "../../commun/stockage/stockage";
import { textes } from "../../commun/textes";
import type { Bibliotheque } from "../domaine/bibliotheque";
import { BibliothequePleineError } from "../domaine/bibliotheque-pleine-error";
import type { Playlist } from "../domaine/playlist";
import type { BibliothequeRepository } from "../donnees/bibliotheque-repository";

export type DependancesBibliotheque = Readonly<{ bibliotheque: BibliothequeRepository; notifications: Notifications }>;

export type EtatBibliotheque = Readonly<{
  playlists: readonly Playlist[];
  aUnHistorique: boolean;
  creerPlaylist: (nom?: string) => Playlist | undefined;
  effacerHistorique: () => void;
  toutEffacer: () => void;
}>;

export const useContenuBibliotheque = (bibliotheque: BibliothequeRepository): Bibliotheque =>
  useSyncExternalStore(
    (abonne) => bibliotheque.observer(abonne),
    () => bibliotheque.lire(),
  );

export const signalerErreurBibliotheque = (erreur: unknown, notifications: Notifications): void => {
  if (erreur instanceof StockageIndisponibleError) notifications.publier(textes.stockage.plein);
  else if (erreur instanceof BibliothequePleineError) notifications.publier(textes.ajout.bibliothequePleine);
  else throw erreur;
};

export const useBibliotheque = ({ bibliotheque, notifications }: DependancesBibliotheque): EtatBibliotheque => {
  const contenu = useContenuBibliotheque(bibliotheque);

  const creerPlaylist = (nom?: string): Playlist | undefined => {
    try {
      return bibliotheque.creerPlaylist(nom ?? textes.bibliotheque.nomParDefaut(contenu.playlists.length + 1));
    } catch (erreur) {
      signalerErreurBibliotheque(erreur, notifications);
      return undefined;
    }
  };

  return {
    playlists: contenu.playlists,
    aUnHistorique: contenu.historique.length > 0,
    creerPlaylist,
    effacerHistorique: () => {
      bibliotheque.effacerHistorique();
      notifications.publier(textes.bibliotheque.historiqueEfface);
    },
    toutEffacer: () => {
      bibliotheque.toutEffacer();
      notifications.publier(textes.bibliotheque.toutEfface);
    },
  };
};
