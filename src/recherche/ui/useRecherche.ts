import type { CatalogueRepository } from "../../catalogue/donnees/catalogue-repository";
import type { Artiste } from "../../catalogue/domaine/artiste";
import type { Morceau } from "../../catalogue/domaine/morceau";
import { estRechercheVide, normaliserRecherche } from "../../catalogue/domaine/recherche";
import { useChargement } from "../../commun/ui/useChargement";

export type EtatRecherche =
  | Readonly<{ statut: "invitation" }>
  | Readonly<{ statut: "chargement" }>
  | Readonly<{ statut: "vide"; recherche: string }>
  | Readonly<{ statut: "erreur"; erreur: unknown; reessayer: () => void }>
  | Readonly<{ statut: "succes"; artistes: readonly Artiste[]; morceaux: readonly Morceau[] }>;

type Resultats = Readonly<{ artistes: readonly Artiste[]; morceaux: readonly Morceau[] }>;

const AUCUN_RESULTAT: Resultats = Object.freeze({ artistes: [], morceaux: [] });

const rechercher = async (catalogue: CatalogueRepository, recherche: string, signal: AbortSignal): Promise<Resultats> => {
  if (estRechercheVide(recherche)) return AUCUN_RESULTAT;
  const [artistes, morceaux] = await Promise.all([
    catalogue.rechercherArtistes(recherche, signal),
    catalogue.rechercherMorceaux(recherche, signal),
  ]);
  return { artistes, morceaux };
};

export const useRecherche = (catalogue: CatalogueRepository, rechercheBrute: string): EtatRecherche => {
  const recherche = normaliserRecherche(rechercheBrute);
  const { etat, reessayer } = useChargement(`recherche:${recherche}`, (signal) => rechercher(catalogue, recherche, signal));
  if (recherche === "") return { statut: "invitation" };
  if (etat.statut === "chargement") return etat;
  if (etat.statut === "erreur") return { statut: "erreur", erreur: etat.erreur, reessayer };
  const { artistes, morceaux } = etat.donnees;
  if (artistes.length === 0 && morceaux.length === 0) return { statut: "vide", recherche };
  return { statut: "succes", artistes, morceaux };
};
