import { useCallback, useEffect, useState } from "react";
import type { CatalogueRepository } from "../../catalogue/donnees/catalogue-repository";
import type { Artiste } from "../../catalogue/domaine/artiste";
import { ElementIntrouvableError } from "../../catalogue/domaine/element-introuvable-error";
import type { Morceau } from "../../catalogue/domaine/morceau";
import { useChargement } from "../../commun/ui/useChargement";

export type Discographie = Readonly<{
  morceaux: readonly Morceau[];
  estTerminee: boolean;
  erreur: unknown;
  reessayer: () => void;
}>;

export type EtatArtiste =
  | Readonly<{ statut: "chargement" }>
  | Readonly<{ statut: "introuvable" }>
  | Readonly<{ statut: "erreur"; erreur: unknown; reessayer: () => void }>
  | Readonly<{ statut: "succes"; artiste: Artiste; discographie: Discographie }>;

type Progression = Readonly<{ cle: string; morceaux: readonly Morceau[]; estTerminee: boolean; erreur: unknown }>;

const useDiscographie = (catalogue: CatalogueRepository, id: string): Discographie => {
  const [tentative, setTentative] = useState(0);
  const [progression, setProgression] = useState<Progression>();
  const cle = `${id}#${tentative}`;

  useEffect(() => {
    const controleur = new AbortController();
    const mettreAJour = (changement: Partial<Progression>) =>
      setProgression((precedente) => ({
        cle,
        morceaux: precedente?.cle === cle ? precedente.morceaux : [],
        estTerminee: false,
        erreur: undefined,
        ...changement,
      }));
    catalogue.listerMorceauxArtiste(id, (morceaux) => mettreAJour({ morceaux }), controleur.signal).then(
      (morceaux) => mettreAJour({ morceaux, estTerminee: true }),
      (erreur: unknown) => {
        if (!controleur.signal.aborted) mettreAJour({ estTerminee: true, erreur });
      },
    );
    return () => controleur.abort();
  }, [catalogue, id, cle]);

  const reessayer = useCallback(() => setTentative((valeur) => valeur + 1), []);
  const actuelle = progression?.cle === cle ? progression : undefined;
  return {
    morceaux: actuelle?.morceaux ?? [],
    estTerminee: actuelle?.estTerminee ?? false,
    erreur: actuelle?.erreur,
    reessayer,
  };
};

export const useArtiste = (catalogue: CatalogueRepository, id: string): EtatArtiste => {
  const { etat, reessayer } = useChargement(`artiste:${id}`, (signal) => catalogue.trouverArtiste(id, signal));
  const discographie = useDiscographie(catalogue, id);
  if (etat.statut === "chargement") return etat;
  if (etat.statut === "erreur" && etat.erreur instanceof ElementIntrouvableError) return { statut: "introuvable" };
  if (etat.statut === "erreur") return { statut: "erreur", erreur: etat.erreur, reessayer };
  return { statut: "succes", artiste: etat.donnees, discographie };
};
