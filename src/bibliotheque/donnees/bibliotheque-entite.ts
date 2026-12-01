import { estIdentifiantValide } from "../../catalogue/domaine/identifiant";
import { retirerDoublons, type Morceau } from "../../catalogue/domaine/morceau";
import {
  BIBLIOTHEQUE_VIDE,
  NOMBRE_MAXIMAL_PLAYLISTS,
  TAILLE_HISTORIQUE,
  type Bibliotheque,
} from "../domaine/bibliotheque";
import { NOMBRE_MAXIMAL_MORCEAUX, nettoyerNom, type Playlist } from "../domaine/playlist";
import {
  estEnregistrement,
  lireAdresseHttps,
  lireEntierPositif,
  lireListe,
  lireTexte,
} from "../../commun/validation/valeurs";

const FORMAT_IDENTIFIANT_PLAYLIST = /^[a-z0-9-]{8,64}$/;
const LONGUEUR_TITRE = 200;
const LONGUEUR_NOM_ARTISTE = 100;
const LONGUEUR_GENRE = 40;
const NOM_PAR_DEFAUT = "Playlist";

const lireMorceauStocke = (brut: unknown): Morceau | undefined => {
  if (!estEnregistrement(brut) || !estIdentifiantValide(brut.id) || !estIdentifiantValide(brut.artisteId)) return undefined;
  const titre = lireTexte(brut.titre, LONGUEUR_TITRE);
  if (titre === "") return undefined;
  return {
    id: brut.id,
    titre,
    artisteId: brut.artisteId,
    artisteNom: lireTexte(brut.artisteNom, LONGUEUR_NOM_ARTISTE),
    pochette: lireAdresseHttps(brut.pochette),
    pochetteGrande: lireAdresseHttps(brut.pochetteGrande),
    duree: lireEntierPositif(brut.duree),
    genre: lireTexte(brut.genre, LONGUEUR_GENRE),
    ecoutes: lireEntierPositif(brut.ecoutes),
  };
};

const lireMorceauxStockes = (brut: unknown, maximum: number): Morceau[] =>
  retirerDoublons(lireListe(Array.isArray(brut) ? brut.slice(0, maximum) : [], lireMorceauStocke));

const lireDate = (brut: unknown, parDefaut: number): number => lireEntierPositif(brut) || parDefaut;

const lirePlaylistStockee = (brut: unknown, maintenant: number): Playlist | undefined => {
  if (!estEnregistrement(brut) || typeof brut.id !== "string" || !FORMAT_IDENTIFIANT_PLAYLIST.test(brut.id)) {
    return undefined;
  }
  return {
    id: brut.id,
    nom: nettoyerNom(typeof brut.nom === "string" ? brut.nom : "") || NOM_PAR_DEFAUT,
    morceaux: lireMorceauxStockes(brut.morceaux, NOMBRE_MAXIMAL_MORCEAUX),
    creeLe: lireDate(brut.creeLe, maintenant),
    modifieLe: lireDate(brut.modifieLe, maintenant),
  };
};

export const lireBibliothequeStockee = (texte: string | null, maintenant: number): Bibliotheque => {
  if (texte === null) return BIBLIOTHEQUE_VIDE;
  try {
    const brut: unknown = JSON.parse(texte);
    if (!estEnregistrement(brut)) return BIBLIOTHEQUE_VIDE;
    const playlists = Array.isArray(brut.playlists) ? brut.playlists.slice(0, NOMBRE_MAXIMAL_PLAYLISTS) : [];
    return {
      playlists: lireListe(playlists, (element) => lirePlaylistStockee(element, maintenant)),
      historique: lireMorceauxStockes(brut.historique, TAILLE_HISTORIQUE),
    };
  } catch {
    return BIBLIOTHEQUE_VIDE;
  }
};

export const ecrireBibliotheque = (bibliotheque: Bibliotheque): string => JSON.stringify(bibliotheque);
