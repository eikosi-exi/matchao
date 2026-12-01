export class NomPlaylistInvalideError extends Error {
  constructor() {
    super("Nom de playlist invalide");
    this.name = "NomPlaylistInvalideError";
  }
}
