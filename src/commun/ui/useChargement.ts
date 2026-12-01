import { useCallback, useEffect, useEffectEvent, useState } from "react";

export type EtatChargement<T> =
  | Readonly<{ statut: "chargement" }>
  | Readonly<{ statut: "succes"; donnees: T }>
  | Readonly<{ statut: "erreur"; erreur: unknown }>;

type Resultat<T> = Readonly<{ cle: string; etat: EtatChargement<T> }>;

export type Chargement<T> = Readonly<{ etat: EtatChargement<T>; reessayer: () => void }>;

export const useChargement = <T>(cle: string, charger: (signal: AbortSignal) => Promise<T>): Chargement<T> => {
  const [tentative, setTentative] = useState(0);
  const [resultat, setResultat] = useState<Resultat<T>>();
  const cleComplete = `${cle}#${tentative}`;
  const lancer = useEffectEvent((signal: AbortSignal) => charger(signal));

  useEffect(() => {
    const controleur = new AbortController();
    lancer(controleur.signal).then(
      (donnees) => setResultat({ cle: cleComplete, etat: { statut: "succes", donnees } }),
      (erreur: unknown) => {
        if (!controleur.signal.aborted) setResultat({ cle: cleComplete, etat: { statut: "erreur", erreur } });
      },
    );
    return () => controleur.abort();
  }, [cleComplete]);

  const reessayer = useCallback(() => setTentative((valeur) => valeur + 1), []);
  const etat: EtatChargement<T> = resultat?.cle === cleComplete ? resultat.etat : { statut: "chargement" };
  return { etat, reessayer };
};
