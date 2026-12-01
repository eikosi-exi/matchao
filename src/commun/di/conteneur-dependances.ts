import type { BibliothequeRepository } from "../../bibliotheque/donnees/bibliotheque-repository";
import { BibliothequeRepositoryLocale } from "../../bibliotheque/donnees/bibliotheque-repository-locale";
import type { CatalogueRepository } from "../../catalogue/donnees/catalogue-repository";
import { CatalogueRepositoryAudius } from "../../catalogue/donnees/catalogue-repository-audius";
import type { LecteurRepository } from "../../lecteur/donnees/lecteur-repository";
import { LecteurRepositoryAudio } from "../../lecteur/donnees/lecteur-repository-audio";
import { PreferencesLecteurLocales } from "../../lecteur/donnees/preferences-lecteur";
import { SessionMediaNavigateur } from "../../lecteur/donnees/session-media";
import { SortieAudioNavigateur } from "../../lecteur/donnees/sortie-audio";
import { MelangeurAleatoire } from "../hasard/melangeur";
import { GenerateurIdentifiantAleatoire } from "../identifiants/generateur-identifiant";
import { Notifications } from "../notifications/notifications";
import { SynchronisationOngletsNavigateur } from "../stockage/stockage";
import { HorlogeSysteme, type Horloge } from "../temps/horloge";

export type ConteneurDependances = Readonly<{
  catalogue: CatalogueRepository;
  bibliotheque: BibliothequeRepository;
  lecteur: LecteurRepository;
  notifications: Notifications;
  horloge: Horloge;
}>;

export const creerConteneurDependances = (fenetre: Window): ConteneurDependances => {
  const horloge = new HorlogeSysteme();
  const melangeur = new MelangeurAleatoire(fenetre.crypto);
  const catalogue = new CatalogueRepositoryAudius((adresse, options) => fenetre.fetch(adresse, options), () =>
    horloge.maintenant(),
  );
  const bibliotheque = new BibliothequeRepositoryLocale({
    stockage: fenetre.localStorage,
    synchronisation: new SynchronisationOngletsNavigateur(fenetre),
    horloge,
    generateur: new GenerateurIdentifiantAleatoire(fenetre.crypto),
  });
  const lecteur = new LecteurRepositoryAudio({
    sortie: new SortieAudioNavigateur(new Audio()),
    session: new SessionMediaNavigateur("mediaSession" in fenetre.navigator ? fenetre.navigator.mediaSession : undefined),
    preferences: new PreferencesLecteurLocales(fenetre.localStorage),
    melanger: (elements) => melangeur.melanger(elements),
    adresseLecture: (id) => catalogue.adresseLecture(id),
    surMorceauLance: (morceau) => bibliotheque.ajouterAHistorique(morceau),
  });
  const notifications = new Notifications((action, delai) => fenetre.setTimeout(action, delai));
  return Object.freeze({ catalogue, bibliotheque, lecteur, notifications, horloge });
};
