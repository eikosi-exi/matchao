export const LONGUEUR_MAXIMALE_RECHERCHE = 100;

const PREMIER_CARACTERE_IMPRIMABLE = 32;
const CARACTERE_SUPPRESSION = 127;

const remplacerControle = (caractere: string): string => {
  const code = caractere.charCodeAt(0);
  return code < PREMIER_CARACTERE_IMPRIMABLE || code === CARACTERE_SUPPRESSION ? " " : caractere;
};

export const normaliserRecherche = (texte: string): string =>
  [...texte].map(remplacerControle).join("").replace(/\s+/g, " ").trim().slice(0, LONGUEUR_MAXIMALE_RECHERCHE);

export const estRechercheVide = (texte: string): boolean => normaliserRecherche(texte) === "";
