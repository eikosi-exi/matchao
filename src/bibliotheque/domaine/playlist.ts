import type { Morceau } from "../../catalogue/domaine/morceau";
import { retirerCaracteresControle } from "../../commun/validation/valeurs";
import { MorceauDejaPresentError } from "./morceau-deja-present-error";
import { NomPlaylistInvalideError } from "./nom-playlist-invalide-error";
import { PlaylistPleineError } from "./playlist-pleine-error";

export const LONGUEUR_MAXIMALE_NOM = 80;
export const NOMBRE_MAXIMAL_MORCEAUX = 5000;

export type Playlist = Readonly<{
  id: string;
  nom: string;
  morceaux: readonly Morceau[];
  creeLe: number;
  modifieLe: number;
}>;

export type NouvellePlaylist = Readonly<{ id: string; nom: string; maintenant: number }>;

export const nettoyerNom = (nom: string): string =>
  retirerCaracteresControle(nom).replace(/\s+/g, " ").trim().slice(0, LONGUEUR_MAXIMALE_NOM);

const validerNom = (nom: string): string => {
  const propre = nettoyerNom(nom);
  if (propre === "") throw new NomPlaylistInvalideError();
  return propre;
};

export const creerPlaylist = ({ id, nom, maintenant }: NouvellePlaylist): Playlist => ({
  id,
  nom: validerNom(nom),
  morceaux: [],
  creeLe: maintenant,
  modifieLe: maintenant,
});

export const renommerPlaylist = (playlist: Playlist, nom: string, maintenant: number): Playlist => ({
  ...playlist,
  nom: validerNom(nom),
  modifieLe: maintenant,
});

export const contientMorceau = (playlist: Playlist, morceauId: string): boolean =>
  playlist.morceaux.some((morceau) => morceau.id === morceauId);

export const ajouterMorceau = (playlist: Playlist, morceau: Morceau, maintenant: number): Playlist => {
  if (contientMorceau(playlist, morceau.id)) throw new MorceauDejaPresentError();
  if (playlist.morceaux.length >= NOMBRE_MAXIMAL_MORCEAUX) throw new PlaylistPleineError();
  return { ...playlist, morceaux: [...playlist.morceaux, morceau], modifieLe: maintenant };
};

export const retirerMorceau = (playlist: Playlist, morceauId: string, maintenant: number): Playlist => ({
  ...playlist,
  morceaux: playlist.morceaux.filter((morceau) => morceau.id !== morceauId),
  modifieLe: maintenant,
});
