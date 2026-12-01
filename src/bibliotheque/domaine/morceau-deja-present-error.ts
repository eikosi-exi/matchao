export class MorceauDejaPresentError extends Error {
  constructor() {
    super("Morceau déjà présent dans la playlist");
    this.name = "MorceauDejaPresentError";
  }
}
