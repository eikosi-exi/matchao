import { useEffect, useEffectEvent, useState } from "react";
import { normaliserRecherche } from "../../catalogue/domaine/recherche";

export const DELAI_SAISIE = 350;

export type SaisieRecherche = Readonly<{
  saisie: string;
  modifier: (texte: string) => void;
  valider: () => void;
}>;

export const useSaisieRecherche = (rechercheActuelle: string, publier: (recherche: string) => void): SaisieRecherche => {
  const [saisie, setSaisie] = useState(rechercheActuelle);
  const [rechercheConnue, setRechercheConnue] = useState(rechercheActuelle);
  const publierEvenement = useEffectEvent(publier);

  if (rechercheActuelle !== rechercheConnue) {
    setRechercheConnue(rechercheActuelle);
    if (normaliserRecherche(saisie) !== rechercheActuelle) setSaisie(rechercheActuelle);
  }

  const normalisee = normaliserRecherche(saisie);

  useEffect(() => {
    if (normalisee === rechercheActuelle) return;
    const minuterie = setTimeout(() => publierEvenement(normalisee), DELAI_SAISIE);
    return () => clearTimeout(minuterie);
  }, [normalisee, rechercheActuelle]);

  return { saisie, modifier: setSaisie, valider: () => publier(normalisee) };
};
