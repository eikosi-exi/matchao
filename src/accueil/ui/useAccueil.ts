import { useSyncExternalStore } from "react";
import type { BibliothequeRepository } from "../../bibliotheque/donnees/bibliotheque-repository";
import type { CatalogueRepository } from "../../catalogue/donnees/catalogue-repository";
import type { Morceau } from "../../catalogue/domaine/morceau";
import { determinerMomentJournee, type MomentJournee } from "../../commun/format/moment-journee";
import type { Horloge } from "../../commun/temps/horloge";
import { useChargement, type EtatChargement } from "../../commun/ui/useChargement";

export const NOMBRE_TENDANCES_ACCUEIL = 20;
export const NOMBRE_RECENTS_ACCUEIL = 12;

export type EtatAccueil = Readonly<{
  moment: MomentJournee;
  historique: readonly Morceau[];
  tendances: EtatChargement<readonly Morceau[]>;
  reessayer: () => void;
}>;

export type DependancesAccueil = Readonly<{
  catalogue: CatalogueRepository;
  bibliotheque: BibliothequeRepository;
  horloge: Horloge;
}>;

export const useAccueil = ({ catalogue, bibliotheque, horloge }: DependancesAccueil): EtatAccueil => {
  const historique = useSyncExternalStore(
    (abonne) => bibliotheque.observer(abonne),
    () => bibliotheque.lire().historique,
  );
  const { etat, reessayer } = useChargement("tendances", async (signal) =>
    (await catalogue.listerTendances(undefined, signal)).slice(0, NOMBRE_TENDANCES_ACCUEIL),
  );
  return {
    moment: determinerMomentJournee(new Date(horloge.maintenant()).getHours()),
    historique,
    tendances: etat,
    reessayer,
  };
};
