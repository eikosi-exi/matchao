import type { CatalogueRepository } from "../../catalogue/donnees/catalogue-repository";
import { trouverGenre, type Genre } from "../../catalogue/domaine/genre";
import { calculerDureeTotale, type Morceau } from "../../catalogue/domaine/morceau";
import { useChargement } from "../../commun/ui/useChargement";

export type EtatMix =
  | Readonly<{ statut: "introuvable" }>
  | Readonly<{ statut: "chargement"; genre: Genre }>
  | Readonly<{ statut: "erreur"; genre: Genre; erreur: unknown; reessayer: () => void }>
  | Readonly<{ statut: "succes"; genre: Genre; morceaux: readonly Morceau[]; dureeTotale: number }>;

export const useMix = (catalogue: CatalogueRepository, slug: string): EtatMix => {
  const genre = trouverGenre(slug);
  const { etat, reessayer } = useChargement(`mix:${slug}`, (signal) =>
    genre === undefined ? Promise.resolve([]) : catalogue.listerTendances(genre, signal),
  );
  if (genre === undefined) return { statut: "introuvable" };
  switch (etat.statut) {
    case "chargement":
      return { statut: "chargement", genre };
    case "erreur":
      return { statut: "erreur", genre, erreur: etat.erreur, reessayer };
    case "succes":
      return { statut: "succes", genre, morceaux: etat.donnees, dureeTotale: calculerDureeTotale(etat.donnees) };
  }
};
