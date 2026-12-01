import { choisirPochetteGrande, type Morceau } from "../../catalogue/domaine/morceau";

export type CommandesSession = Readonly<{
  lire: () => void;
  mettreEnPause: () => void;
  precedent: () => void;
  suivant: () => void;
  positionner: (secondes: number) => void;
}>;

export interface SessionMedia {
  afficher(morceau: Morceau, album: string): void;
  brancher(commandes: CommandesSession): void;
}

export class SessionMediaNavigateur implements SessionMedia {
  constructor(private readonly session: MediaSession | undefined) {}

  afficher(morceau: Morceau, album: string): void {
    if (this.session === undefined) return;
    const pochette = choisirPochetteGrande(morceau);
    this.session.metadata = new MediaMetadata({
      title: morceau.titre,
      artist: morceau.artisteNom,
      album,
      artwork: pochette === undefined ? [] : [{ src: pochette, sizes: "480x480", type: "image/jpeg" }],
    });
  }

  brancher(commandes: CommandesSession): void {
    this.associer("play", commandes.lire);
    this.associer("pause", commandes.mettreEnPause);
    this.associer("previoustrack", commandes.precedent);
    this.associer("nexttrack", commandes.suivant);
    this.associer("seekto", (details) => {
      if (details.seekTime !== undefined) commandes.positionner(details.seekTime);
    });
  }

  private associer(action: MediaSessionAction, gestionnaire: MediaSessionActionHandler): void {
    try {
      this.session?.setActionHandler(action, gestionnaire);
    } catch (erreur) {
      if (!(erreur instanceof DOMException)) throw erreur;
    }
  }
}

export class SessionMediaAbsente implements SessionMedia {
  afficher(): void {}

  brancher(): void {}
}
