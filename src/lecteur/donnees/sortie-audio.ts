export type EvenementAudio = "lecture" | "pause" | "attente" | "enCours" | "progression" | "duree" | "fin" | "erreur";

export interface SortieAudio {
  readonly position: number;
  readonly duree: number;
  readonly estEnPause: boolean;
  readonly aUneSource: boolean;
  charger(adresse: string): void;
  lire(): Promise<void>;
  mettreEnPause(): void;
  positionner(secondes: number): void;
  reglerVolume(volume: number): void;
  ecouter(evenement: EvenementAudio, rappel: () => void): () => void;
}

const EVENEMENTS_NAVIGATEUR = Object.freeze({
  lecture: "play",
  pause: "pause",
  attente: "waiting",
  enCours: "playing",
  progression: "timeupdate",
  duree: "durationchange",
  fin: "ended",
  erreur: "error",
} satisfies Record<EvenementAudio, keyof HTMLMediaElementEventMap>);

export class SortieAudioNavigateur implements SortieAudio {
  constructor(private readonly element: HTMLAudioElement) {
    element.preload = "auto";
  }

  get position(): number {
    return this.element.currentTime;
  }

  get duree(): number {
    return Number.isFinite(this.element.duration) ? this.element.duration : 0;
  }

  get estEnPause(): boolean {
    return this.element.paused;
  }

  get aUneSource(): boolean {
    return this.element.src !== "";
  }

  charger(adresse: string): void {
    this.element.src = adresse;
  }

  lire(): Promise<void> {
    return this.element.play();
  }

  mettreEnPause(): void {
    this.element.pause();
  }

  positionner(secondes: number): void {
    this.element.currentTime = secondes;
  }

  reglerVolume(volume: number): void {
    this.element.volume = volume;
  }

  ecouter(evenement: EvenementAudio, rappel: () => void): () => void {
    const nom = EVENEMENTS_NAVIGATEUR[evenement];
    this.element.addEventListener(nom, rappel);
    return () => this.element.removeEventListener(nom, rappel);
  }
}
