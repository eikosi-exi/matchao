import type { Artiste } from "../domaine/artiste";
import type { Genre } from "../domaine/genre";
import type { Morceau } from "../domaine/morceau";

export type SuiviChargement = (morceaux: readonly Morceau[]) => void;

export interface CatalogueRepository {
  rechercherMorceaux(recherche: string, signal: AbortSignal): Promise<readonly Morceau[]>;
  rechercherArtistes(recherche: string, signal: AbortSignal): Promise<readonly Artiste[]>;
  listerTendances(genre: Genre | undefined, signal: AbortSignal): Promise<readonly Morceau[]>;
  trouverArtiste(id: string, signal: AbortSignal): Promise<Artiste>;
  listerMorceauxArtiste(id: string, suivi: SuiviChargement, signal: AbortSignal): Promise<readonly Morceau[]>;
  adresseLecture(id: string): string;
}
