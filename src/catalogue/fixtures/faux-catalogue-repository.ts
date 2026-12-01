import type { CatalogueRepository, SuiviChargement } from "../donnees/catalogue-repository";
import type { Artiste } from "../domaine/artiste";
import { ElementIntrouvableError } from "../domaine/element-introuvable-error";
import type { Genre } from "../domaine/genre";
import type { Morceau } from "../domaine/morceau";

export type DonneesFauxCatalogue = Partial<{
  morceaux: readonly Morceau[];
  artistes: readonly Artiste[];
  tendances: readonly Morceau[];
  discographie: readonly Morceau[];
  erreur: Error;
  enAttente: boolean;
}>;

export class FauxCatalogueRepository implements CatalogueRepository {
  readonly genresDemandes: (Genre | undefined)[] = [];

  constructor(private readonly donnees: DonneesFauxCatalogue = {}) {}

  rechercherMorceaux(): Promise<readonly Morceau[]> {
    return this.repondre(this.donnees.morceaux ?? []);
  }

  rechercherArtistes(): Promise<readonly Artiste[]> {
    return this.repondre(this.donnees.artistes ?? []);
  }

  listerTendances(genre: Genre | undefined): Promise<readonly Morceau[]> {
    this.genresDemandes.push(genre);
    return this.repondre(this.donnees.tendances ?? []);
  }

  async trouverArtiste(id: string): Promise<Artiste> {
    const artistes = await this.repondre(this.donnees.artistes ?? []);
    const artiste = artistes.find((candidat) => candidat.id === id);
    if (artiste === undefined) throw new ElementIntrouvableError(id);
    return artiste;
  }

  async listerMorceauxArtiste(_id: string, suivi: SuiviChargement): Promise<readonly Morceau[]> {
    const morceaux = await this.repondre(this.donnees.discographie ?? []);
    suivi(morceaux);
    return morceaux;
  }

  adresseLecture(id: string): string {
    return `https://audio.test/${id}`;
  }

  private repondre<T>(valeur: T): Promise<T> {
    if (this.donnees.enAttente === true) return new Promise<T>(() => undefined);
    if (this.donnees.erreur !== undefined) return Promise.reject(this.donnees.erreur);
    return Promise.resolve(valeur);
  }
}
