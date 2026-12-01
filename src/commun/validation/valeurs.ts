export type Enregistrement = Readonly<Record<string, unknown>>;

const PREMIER_CARACTERE_IMPRIMABLE = 32;
const CARACTERE_SUPPRESSION = 127;
const LONGUEUR_MAXIMALE_ADRESSE = 2048;

const estImprimable = (caractere: string): boolean => {
  const code = caractere.charCodeAt(0);
  return code >= PREMIER_CARACTERE_IMPRIMABLE && code !== CARACTERE_SUPPRESSION;
};

export const retirerCaracteresControle = (texte: string): string => [...texte].filter(estImprimable).join("");

export const estEnregistrement = (valeur: unknown): valeur is Enregistrement =>
  typeof valeur === "object" && valeur !== null && !Array.isArray(valeur);

export const lireTexte = (valeur: unknown, longueurMaximale: number): string =>
  typeof valeur === "string" ? retirerCaracteresControle(valeur).trim().slice(0, longueurMaximale) : "";

export const lireEntierPositif = (valeur: unknown): number =>
  typeof valeur === "number" && Number.isFinite(valeur) && valeur >= 0 ? Math.floor(valeur) : 0;

export const lireAdresseHttps = (valeur: unknown): string | undefined => {
  if (typeof valeur !== "string" || valeur.length > LONGUEUR_MAXIMALE_ADRESSE) return undefined;
  try {
    const adresse = new URL(valeur);
    return adresse.protocol === "https:" ? adresse.href : undefined;
  } catch {
    return undefined;
  }
};

export const lireListe = <T>(valeur: unknown, convertir: (element: unknown) => T | undefined): T[] =>
  Array.isArray(valeur) ? valeur.map(convertir).filter((element): element is T => element !== undefined) : [];
