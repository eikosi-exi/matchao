import type { Morceau } from "../../catalogue/domaine/morceau";
import { SourceObservable, type Abonne, type Desabonnement } from "../../commun/etat/source-observable";
import {
  FILE_VIDE,
  basculerAleatoire,
  changerRepetition,
  demarrerFile,
  morceauCourant,
  passerAuSuivant,
  revenirAuPrecedent,
  type Melanger,
  type ResultatDeplacement,
} from "../domaine/file-lecture";
import type { EtatLecture, IncidentLecture, LecteurRepository, OptionsLancement } from "./lecteur-repository";
import { borner, type PreferencesLecteur } from "./preferences-lecteur";
import type { SessionMedia } from "./session-media";
import type { SortieAudio } from "./sortie-audio";

const ERREURS_AVANT_ABANDON = 5;
const NOM_ALBUM = "matchao";

export type DependancesLecteur = Readonly<{
  sortie: SortieAudio;
  session: SessionMedia;
  preferences: PreferencesLecteur;
  melanger: Melanger;
  adresseLecture: (id: string) => string;
  surMorceauLance: (morceau: Morceau) => void;
}>;

export class LecteurRepositoryAudio implements LecteurRepository {
  private readonly source: SourceObservable<EtatLecture>;
  private readonly abonnesIncidents = new Set<(incident: IncidentLecture) => void>();
  private erreursConsecutives = 0;

  constructor(private readonly dependances: DependancesLecteur) {
    const volume = dependances.preferences.lireVolume();
    dependances.sortie.reglerVolume(volume);
    this.source = new SourceObservable<EtatLecture>({
      file: FILE_VIDE,
      estEnLecture: false,
      estEnAttente: false,
      position: 0,
      duree: 0,
      volume,
    });
    this.brancherSortie();
    this.brancherSession();
  }

  lire(): EtatLecture {
    return this.source.lire();
  }

  observer(abonne: Abonne): Desabonnement {
    return this.source.observer(abonne);
  }

  observerIncidents(rappel: (incident: IncidentLecture) => void): Desabonnement {
    this.abonnesIncidents.add(rappel);
    return () => {
      this.abonnesIncidents.delete(rappel);
    };
  }

  lancer(morceaux: readonly Morceau[], depart: number, options: OptionsLancement = {}): void {
    const etat = this.source.lire();
    const aleatoire = options.aleatoire ?? etat.file.aleatoire;
    this.modifier({ file: demarrerFile(etat.file, { morceaux, depart, aleatoire }, this.dependances.melanger) });
    this.erreursConsecutives = 0;
    this.chargerCourant();
  }

  basculerLecture(): void {
    const { sortie } = this.dependances;
    if (morceauCourant(this.source.lire().file) === undefined) return;
    if (!sortie.estEnPause) {
      sortie.mettreEnPause();
      return;
    }
    if (sortie.aUneSource) this.demarrer();
    else this.chargerCourant();
  }

  suivant(): void {
    this.appliquer(passerAuSuivant(this.source.lire().file, false));
  }

  precedent(): void {
    this.appliquer(revenirAuPrecedent(this.source.lire().file, this.dependances.sortie.position));
  }

  positionner(secondes: number): void {
    if (!Number.isFinite(secondes)) return;
    const duree = this.dependances.sortie.duree || this.source.lire().duree;
    const position = borner(secondes, 0, duree);
    this.dependances.sortie.positionner(position);
    this.modifier({ position });
  }

  reglerVolume(volume: number): void {
    const borne = borner(volume, 0, 1);
    this.dependances.sortie.reglerVolume(borne);
    this.dependances.preferences.enregistrerVolume(borne);
    this.modifier({ volume: borne });
  }

  basculerAleatoire(): void {
    this.modifier({ file: basculerAleatoire(this.source.lire().file, this.dependances.melanger) });
  }

  changerRepetition(): void {
    this.modifier({ file: changerRepetition(this.source.lire().file) });
  }

  private modifier(changement: Partial<EtatLecture>): void {
    this.source.publier({ ...this.source.lire(), ...changement });
  }

  private appliquer({ file, action }: ResultatDeplacement): void {
    this.modifier({ file });
    if (action === "lire") this.chargerCourant();
    if (action === "recommencer") this.recommencer();
    if (action === "arreter") this.arreter();
  }

  private chargerCourant(): void {
    const morceau = morceauCourant(this.source.lire().file);
    if (morceau === undefined) return;
    this.dependances.sortie.charger(this.dependances.adresseLecture(morceau.id));
    this.modifier({ position: 0, duree: morceau.duree, estEnAttente: true });
    this.dependances.session.afficher(morceau, NOM_ALBUM);
    this.dependances.surMorceauLance(morceau);
    this.demarrer();
  }

  private demarrer(): void {
    this.dependances.sortie.lire().catch((erreur: unknown) => {
      if (erreur instanceof DOMException) this.modifier({ estEnLecture: false, estEnAttente: false });
    });
  }

  private recommencer(): void {
    this.dependances.sortie.positionner(0);
    this.modifier({ position: 0 });
    this.demarrer();
  }

  private arreter(): void {
    this.dependances.sortie.mettreEnPause();
    this.dependances.sortie.positionner(0);
    this.modifier({ estEnLecture: false, position: 0 });
  }

  private signaler(incident: IncidentLecture): void {
    this.abonnesIncidents.forEach((rappel) => rappel(incident));
  }

  private gererErreur(): void {
    if (!this.dependances.sortie.aUneSource) return;
    this.erreursConsecutives += 1;
    this.modifier({ estEnAttente: false });
    if (this.erreursConsecutives >= ERREURS_AVANT_ABANDON) {
      this.modifier({ estEnLecture: false });
      this.signaler("lectureImpossible");
      return;
    }
    this.signaler("morceauIndisponible");
    const resultat = passerAuSuivant(this.source.lire().file, false);
    if (resultat.action === "lire") this.appliquer(resultat);
    else this.modifier({ estEnLecture: false });
  }

  private brancherSortie(): void {
    const { sortie } = this.dependances;
    sortie.ecouter("lecture", () => this.modifier({ estEnLecture: true }));
    sortie.ecouter("pause", () => this.modifier({ estEnLecture: false }));
    sortie.ecouter("attente", () => this.modifier({ estEnAttente: true }));
    sortie.ecouter("enCours", () => {
      this.erreursConsecutives = 0;
      this.modifier({ estEnAttente: false, estEnLecture: true });
    });
    sortie.ecouter("progression", () => this.modifier({ position: sortie.position }));
    sortie.ecouter("duree", () => {
      if (sortie.duree > 0) this.modifier({ duree: sortie.duree });
    });
    sortie.ecouter("fin", () => this.appliquer(passerAuSuivant(this.source.lire().file, true)));
    sortie.ecouter("erreur", () => this.gererErreur());
  }

  private brancherSession(): void {
    this.dependances.session.brancher({
      lire: () => {
        if (this.dependances.sortie.estEnPause) this.basculerLecture();
      },
      mettreEnPause: () => this.dependances.sortie.mettreEnPause(),
      precedent: () => this.precedent(),
      suivant: () => this.suivant(),
      positionner: (secondes) => this.positionner(secondes),
    });
  }
}
