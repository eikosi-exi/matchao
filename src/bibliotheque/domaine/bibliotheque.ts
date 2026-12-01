import type { Morceau } from "../../catalogue/domaine/morceau";
import { BibliothequePleineError } from "./bibliotheque-pleine-error";
import type { Playlist } from "./playlist";
import { PlaylistIntrouvableError } from "./playlist-introuvable-error";

export const NOMBRE_MAXIMAL_PLAYLISTS = 500;
export const TAILLE_HISTORIQUE = 30;

export type Bibliotheque = Readonly<{
  playlists: readonly Playlist[];
  historique: readonly Morceau[];
}>;

export const BIBLIOTHEQUE_VIDE: Bibliotheque = Object.freeze({ playlists: [], historique: [] });

export const trouverPlaylist = (bibliotheque: Bibliotheque, id: string): Playlist | undefined =>
  bibliotheque.playlists.find((playlist) => playlist.id === id);

export const exigerPlaylist = (bibliotheque: Bibliotheque, id: string): Playlist => {
  const playlist = trouverPlaylist(bibliotheque, id);
  if (playlist === undefined) throw new PlaylistIntrouvableError();
  return playlist;
};

export const ajouterPlaylist = (bibliotheque: Bibliotheque, playlist: Playlist): Bibliotheque => {
  if (bibliotheque.playlists.length >= NOMBRE_MAXIMAL_PLAYLISTS) throw new BibliothequePleineError();
  return { ...bibliotheque, playlists: [playlist, ...bibliotheque.playlists] };
};

export const remplacerPlaylist = (bibliotheque: Bibliotheque, playlist: Playlist): Bibliotheque => ({
  ...bibliotheque,
  playlists: bibliotheque.playlists.map((existante) => (existante.id === playlist.id ? playlist : existante)),
});

export const supprimerPlaylist = (bibliotheque: Bibliotheque, id: string): Bibliotheque => ({
  ...bibliotheque,
  playlists: bibliotheque.playlists.filter((playlist) => playlist.id !== id),
});

export const ajouterAHistorique = (bibliotheque: Bibliotheque, morceau: Morceau): Bibliotheque => ({
  ...bibliotheque,
  historique: [morceau, ...bibliotheque.historique.filter((ecoute) => ecoute.id !== morceau.id)].slice(0, TAILLE_HISTORIQUE),
});

export const effacerHistorique = (bibliotheque: Bibliotheque): Bibliotheque => ({ ...bibliotheque, historique: [] });
