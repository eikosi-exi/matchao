import type { Stockage, SynchronisationOnglets } from "../stockage/stockage";
import type { GenerateurIdentifiant } from "../identifiants/generateur-identifiant";
import type { Horloge } from "../temps/horloge";

export class FauxStockage implements Stockage {
  readonly valeurs = new Map<string, string>();
  estPlein = false;

  getItem(cle: string): string | null {
    return this.valeurs.get(cle) ?? null;
  }

  setItem(cle: string, valeur: string): void {
    if (this.estPlein) throw new DOMException("plein", "QuotaExceededError");
    this.valeurs.set(cle, valeur);
  }

  removeItem(cle: string): void {
    this.valeurs.delete(cle);
  }
}

export class FausseSynchronisation implements SynchronisationOnglets {
  private readonly rappels = new Map<string, () => void>();

  surChangement(cle: string, rappel: () => void): () => void {
    this.rappels.set(cle, rappel);
    return () => this.rappels.delete(cle);
  }

  simulerChangement(cle: string): void {
    this.rappels.get(cle)?.();
  }
}

export class FausseHorloge implements Horloge {
  constructor(private instant = new Date(2026, 10, 30, 20, 0).getTime()) {}

  maintenant(): number {
    return this.instant;
  }

  avancer(millisecondes: number): void {
    this.instant += millisecondes;
  }
}

export class FauxGenerateur implements GenerateurIdentifiant {
  private compteur = 0;

  generer(): string {
    this.compteur += 1;
    return `playlist-${String(this.compteur).padStart(4, "0")}`;
  }
}

export const melangerEnInversant = <T>(elements: readonly T[]): T[] => [...elements].reverse();
