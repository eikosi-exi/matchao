import type { Morceau } from "../../catalogue/domaine/morceau";
import type { PreferencesLecteur } from "../donnees/preferences-lecteur";
import type { CommandesSession, SessionMedia } from "../donnees/session-media";
import type { EvenementAudio, SortieAudio } from "../donnees/sortie-audio";

export class FausseSortieAudio implements SortieAudio {
  position = 0;
  duree = 0;
  estEnPause = true;
  volume = 1;
  adresse = "";
  lectureRefusee = false;
  private readonly ecouteurs = new Map<EvenementAudio, Set<() => void>>();

  get aUneSource(): boolean {
    return this.adresse !== "";
  }

  charger(adresse: string): void {
    this.adresse = adresse;
    this.position = 0;
  }

  lire(): Promise<void> {
    if (this.lectureRefusee) return Promise.reject(new DOMException("refus", "NotAllowedError"));
    this.estEnPause = false;
    this.emettre("lecture");
    return Promise.resolve();
  }

  mettreEnPause(): void {
    this.estEnPause = true;
    this.emettre("pause");
  }

  positionner(secondes: number): void {
    this.position = secondes;
  }

  reglerVolume(volume: number): void {
    this.volume = volume;
  }

  ecouter(evenement: EvenementAudio, rappel: () => void): () => void {
    const rappels = this.ecouteurs.get(evenement) ?? new Set();
    rappels.add(rappel);
    this.ecouteurs.set(evenement, rappels);
    return () => rappels.delete(rappel);
  }

  emettre(evenement: EvenementAudio): void {
    this.ecouteurs.get(evenement)?.forEach((rappel) => rappel());
  }
}

export class FausseSessionMedia implements SessionMedia {
  affiche: Morceau | undefined;
  commandes: CommandesSession | undefined;

  afficher(morceau: Morceau): void {
    this.affiche = morceau;
  }

  brancher(commandes: CommandesSession): void {
    this.commandes = commandes;
  }
}

export class FaussesPreferences implements PreferencesLecteur {
  constructor(public volume = 0.5) {}

  lireVolume(): number {
    return this.volume;
  }

  enregistrerVolume(volume: number): void {
    this.volume = volume;
  }
}
