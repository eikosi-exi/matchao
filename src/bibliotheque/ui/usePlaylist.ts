import type { Morceau } from "../../catalogue/domaine/morceau";
import { calculerDureeTotale } from "../../catalogue/domaine/morceau";
import { textes } from "../../commun/textes";
import { trouverPlaylist } from "../domaine/bibliotheque";
import { NomPlaylistInvalideError } from "../domaine/nom-playlist-invalide-error";
import type { Playlist } from "../domaine/playlist";
import { signalerErreurBibliotheque, useContenuBibliotheque, type DependancesBibliotheque } from "./useBibliotheque";

export type ActionsPlaylist = Readonly<{
  renommer: (nom: string) => boolean;
  supprimer: () => void;
  retirer: (morceau: Morceau) => void;
}>;

export type EtatPlaylist =
  | Readonly<{ statut: "introuvable" }>
  | Readonly<{ statut: "contenu"; playlist: Playlist; dureeTotale: number; actions: ActionsPlaylist }>;

export const usePlaylist = ({ bibliotheque, notifications }: DependancesBibliotheque, id: string): EtatPlaylist => {
  const playlist = trouverPlaylist(useContenuBibliotheque(bibliotheque), id);
  if (playlist === undefined) return { statut: "introuvable" };

  const executer = (action: () => void, message?: string): boolean => {
    try {
      action();
      if (message !== undefined) notifications.publier(message);
      return true;
    } catch (erreur) {
      if (erreur instanceof NomPlaylistInvalideError) notifications.publier(textes.playlist.nomInvalide);
      else signalerErreurBibliotheque(erreur, notifications);
      return false;
    }
  };

  return {
    statut: "contenu",
    playlist,
    dureeTotale: calculerDureeTotale(playlist.morceaux),
    actions: {
      renommer: (nom) => executer(() => bibliotheque.renommerPlaylist(id, nom)),
      supprimer: () => {
        executer(() => bibliotheque.supprimerPlaylist(id), textes.playlist.supprimee);
      },
      retirer: (morceau) => {
        executer(() => bibliotheque.retirerMorceau(id, morceau.id), textes.playlist.morceauRetire);
      },
    },
  };
};
