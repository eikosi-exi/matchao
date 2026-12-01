export interface Melangeur {
  melanger<T>(elements: readonly T[]): T[];
}

export class MelangeurAleatoire implements Melangeur {
  constructor(private readonly cryptographie: Crypto) {}

  melanger<T>(elements: readonly T[]): T[] {
    const copie = [...elements];
    for (let indice = copie.length - 1; indice > 0; indice--) {
      const autre = this.tirerEntier(indice + 1);
      const courant = copie[indice];
      const echange = copie[autre];
      if (courant === undefined || echange === undefined) continue;
      copie[indice] = echange;
      copie[autre] = courant;
    }
    return copie;
  }

  private tirerEntier(borne: number): number {
    const [valeur = 0] = this.cryptographie.getRandomValues(new Uint32Array(1));
    return valeur % borne;
  }
}
