export class PlaylistPleineError extends Error {
  constructor() {
    super("Nombre maximal de morceaux atteint");
    this.name = "PlaylistPleineError";
  }
}
