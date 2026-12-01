import IconeAccueil from "../../icones/bx-home.svg?react";
import IconeAjouter from "../../icones/bx-plus.svg?react";
import IconeAjouterListe from "../../icones/bx-list-plus.svg?react";
import IconeAleatoire from "../../icones/bx-shuffle.svg?react";
import IconeBibliotheque from "../../icones/bx-library.svg?react";
import IconeBouclier from "../../icones/bx-shield.svg?react";
import IconeChevron from "../../icones/bx-chevron-down.svg?react";
import IconeCoche from "../../icones/bx-check.svg?react";
import IconeErreur from "../../icones/bx-error-circle.svg?react";
import IconeFermer from "../../icones/bx-x.svg?react";
import IconeLecture from "../../icones/bx-play.svg?react";
import IconeModifier from "../../icones/bx-pencil.svg?react";
import IconeMusique from "../../icones/bx-music.svg?react";
import IconePause from "../../icones/bx-pause.svg?react";
import IconePrecedent from "../../icones/bx-skip-previous.svg?react";
import IconeRecherche from "../../icones/bx-search.svg?react";
import IconeRepetition from "../../icones/bx-repeat.svg?react";
import IconeRetour from "../../icones/bx-arrow-back.svg?react";
import IconeSonCoupe from "../../icones/bx-volume-mute.svg?react";
import IconeSuivant from "../../icones/bx-skip-next.svg?react";
import IconeSupprimer from "../../icones/bx-trash.svg?react";
import IconeVerifie from "../../icones/bx-badge-check.svg?react";
import IconeVolume from "../../icones/bx-volume-full.svg?react";

const ICONES = Object.freeze({
  accueil: IconeAccueil,
  ajouter: IconeAjouter,
  ajouterListe: IconeAjouterListe,
  aleatoire: IconeAleatoire,
  bibliotheque: IconeBibliotheque,
  bouclier: IconeBouclier,
  chevron: IconeChevron,
  coche: IconeCoche,
  erreur: IconeErreur,
  fermer: IconeFermer,
  lecture: IconeLecture,
  modifier: IconeModifier,
  musique: IconeMusique,
  pause: IconePause,
  precedent: IconePrecedent,
  recherche: IconeRecherche,
  repetition: IconeRepetition,
  retour: IconeRetour,
  sonCoupe: IconeSonCoupe,
  suivant: IconeSuivant,
  supprimer: IconeSupprimer,
  verifie: IconeVerifie,
  volume: IconeVolume,
});

export type NomIcone = keyof typeof ICONES;
export type TailleIcone = "texte" | "barre" | "grande";

type IconeProps = Readonly<{ nom: NomIcone; taille?: TailleIcone }>;

export const Icone = ({ nom, taille = "barre" }: IconeProps) => {
  const Dessin = ICONES[nom];
  return <Dessin className={`icone icone--${taille}`} aria-hidden="true" focusable="false" />;
};
