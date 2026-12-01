export type Stockage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface SynchronisationOnglets {
  surChangement(cle: string, rappel: () => void): () => void;
}

export class SynchronisationOngletsNavigateur implements SynchronisationOnglets {
  constructor(private readonly fenetre: Pick<Window, "addEventListener" | "removeEventListener">) {}

  surChangement(cle: string, rappel: () => void): () => void {
    const ecouter = (evenement: StorageEvent) => {
      if (evenement.key === cle || evenement.key === null) rappel();
    };
    this.fenetre.addEventListener("storage", ecouter);
    return () => this.fenetre.removeEventListener("storage", ecouter);
  }
}

export class StockageIndisponibleError extends Error {
  constructor() {
    super("Stockage local indisponible ou plein");
    this.name = "StockageIndisponibleError";
  }
}
