export interface GenerateurIdentifiant {
  generer(): string;
}

export class GenerateurIdentifiantAleatoire implements GenerateurIdentifiant {
  constructor(private readonly cryptographie: Crypto) {}

  generer(): string {
    return this.cryptographie.randomUUID();
  }
}
