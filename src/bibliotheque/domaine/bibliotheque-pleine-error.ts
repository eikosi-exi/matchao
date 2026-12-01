export class BibliothequePleineError extends Error {
  constructor() {
    super("Nombre maximal de playlists atteint");
    this.name = "BibliothequePleineError";
  }
}
