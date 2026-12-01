export class PlaylistIntrouvableError extends Error {
  constructor() {
    super("Playlist introuvable");
    this.name = "PlaylistIntrouvableError";
  }
}
