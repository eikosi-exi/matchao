import type { Morceau } from "../../catalogue/domaine/morceau";
import { textes } from "../../commun/textes";
import { MorceauDejaPresentError } from "../domaine/morceau-deja-present-error";
import { NomPlaylistInvalideError } from "../domaine/nom-playlist-invalide-error";
import { contientMorceau, type Playlist } from "../domaine/playlist";
import { PlaylistPleineError } from "../domaine/playlist-pleine-error";
import { signalerErreurBibliotheque, useContenuBibliotheque, type DependancesBibliotheque } from "./useBibliotheque";

export type ChoixPlaylist = Readonly<{ playlist: Playlist; contientDeja: boolean }>;

export type EtatAjoutPlaylist = Readonly<{
  choix: readonly ChoixPlaylist[];
  ajouter: (playlist: Playlist) => void;
  creerEtAjouter: (nom: string) => boolean;
}>;

export const useAjoutPlaylist = ({ bibliotheque, notifications }: DependancesBibliotheque, morceau: Morceau): EtatAjoutPlaylist => {
  const { playlists } = useContenuBibliotheque(bibliotheque);

  const ajouter = (playlist: Playlist) => {
    try {
      bibliotheque.ajouterMorceau(playlist.id, morceau);
      notifications.publier(textes.ajout.ajoute(playlist.nom));
    } catch (erreur) {
      if (erreur instanceof MorceauDejaPresentError) notifications.publier(textes.ajout.dejaPresent(playlist.nom));
      else if (erreur instanceof PlaylistPleineError) notifications.publier(textes.ajout.pleine);
      else signalerErreurBibliotheque(erreur, notifications);
    }
  };

  const creerEtAjouter = (nom: string): boolean => {
    try {
      ajouter(bibliotheque.creerPlaylist(nom));
      return true;
    } catch (erreur) {
      if (erreur instanceof NomPlaylistInvalideError) notifications.publier(textes.playlist.nomInvalide);
      else signalerErreurBibliotheque(erreur, notifications);
      return false;
    }
  };

  return {
    choix: playlists.map((playlist) => ({ playlist, contientDeja: contientMorceau(playlist, morceau.id) })),
    ajouter,
    creerEtAjouter,
  };
};
