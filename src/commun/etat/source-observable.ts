export type Abonne = () => void;
export type Desabonnement = () => void;

export class SourceObservable<T> {
  private valeur: T;
  private readonly abonnes = new Set<Abonne>();

  constructor(valeurInitiale: T) {
    this.valeur = valeurInitiale;
  }

  lire(): T {
    return this.valeur;
  }

  publier(valeur: T): void {
    if (Object.is(valeur, this.valeur)) return;
    this.valeur = valeur;
    this.abonnes.forEach((abonne) => abonne());
  }

  observer(abonne: Abonne): Desabonnement {
    this.abonnes.add(abonne);
    return () => {
      this.abonnes.delete(abonne);
    };
  }
}
