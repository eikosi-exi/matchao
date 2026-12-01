import type { Artiste } from "../domaine/artiste";
import { estIdentifiantValide } from "../domaine/identifiant";
import type { Morceau } from "../domaine/morceau";
import {
  estEnregistrement,
  lireAdresseHttps,
  lireEntierPositif,
  lireTexte,
  type Enregistrement,
} from "../../commun/validation/valeurs";

const LONGUEUR_TITRE = 200;
const LONGUEUR_NOM = 100;
const LONGUEUR_GENRE = 40;
const LONGUEUR_PSEUDO = 60;

type TailleImage = "150x150" | "480x480" | "1000x1000";

const lireImage = (valeur: unknown, taille: TailleImage): string | undefined =>
  estEnregistrement(valeur) ? lireAdresseHttps(valeur[taille]) : undefined;

const lireImageGrande = (valeur: unknown): string | undefined =>
  lireImage(valeur, "480x480") ?? lireImage(valeur, "1000x1000");

const estDiffusable = (brut: Enregistrement): boolean => {
  if (brut.is_streamable === false || brut.is_delete === true || brut.is_unlisted === true) return false;
  return !(estEnregistrement(brut.access) && brut.access.stream === false);
};

const lireAuteur = (brut: Enregistrement): Enregistrement | undefined => {
  const auteur = brut.user;
  return estEnregistrement(auteur) && estIdentifiantValide(auteur.id) ? auteur : undefined;
};

export const convertirMorceau = (brut: unknown): Morceau | undefined => {
  if (!estEnregistrement(brut) || !estIdentifiantValide(brut.id) || !estDiffusable(brut)) return undefined;
  const auteur = lireAuteur(brut);
  const titre = lireTexte(brut.title, LONGUEUR_TITRE);
  if (auteur === undefined || titre === "") return undefined;
  return {
    id: brut.id,
    titre,
    artisteId: String(auteur.id),
    artisteNom: lireTexte(auteur.name, LONGUEUR_NOM) || lireTexte(auteur.handle, LONGUEUR_NOM),
    pochette: lireImage(brut.artwork, "150x150"),
    pochetteGrande: lireImageGrande(brut.artwork),
    duree: lireEntierPositif(brut.duration),
    genre: lireTexte(brut.genre, LONGUEUR_GENRE),
    ecoutes: lireEntierPositif(brut.play_count),
  };
};

export const convertirArtiste = (brut: unknown): Artiste | undefined => {
  if (!estEnregistrement(brut) || !estIdentifiantValide(brut.id) || brut.is_deactivated === true) return undefined;
  const nom = lireTexte(brut.name, LONGUEUR_NOM) || lireTexte(brut.handle, LONGUEUR_NOM);
  if (nom === "") return undefined;
  return {
    id: brut.id,
    nom,
    pseudo: lireTexte(brut.handle, LONGUEUR_PSEUDO),
    photo: lireImage(brut.profile_picture, "150x150"),
    photoGrande: lireImageGrande(brut.profile_picture),
    nombreMorceaux: lireEntierPositif(brut.track_count),
    abonnes: lireEntierPositif(brut.follower_count),
    estVerifie: brut.is_verified === true,
  };
};
