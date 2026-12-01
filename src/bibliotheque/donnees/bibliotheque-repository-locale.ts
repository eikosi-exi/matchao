import type { Morceau } from "../../catalogue/domaine/morceau";
import { SourceObservable, type Abonne, type Desabonnement } from "../../commun/etat/source-observable";
import type { GenerateurIdentifiant } from "../../commun/identifiants/generateur-identifiant";
import { StockageIndisponibleError, type Stockage, type SynchronisationOnglets } from "../../commun/stockage/stockage";
import type { Horloge } from "../../commun/temps/horloge";
import {
  BIBLIOTHEQUE_VIDE,
  ajouterAHistorique,
  ajouterPlaylist,
  effacerHistorique,
  exigerPlaylist,
  remplacerPlaylist,
  supprimerPlaylist,
  type Bibliotheque,
} from "../domaine/bibliotheque";
import { ajouterMorceau, creerPlaylist, renommerPlaylist, retirerMorceau, type Playlist } from "../domaine/playlist";
import { ecrireBibliotheque, lireBibliothequeStockee } from "./bibliotheque-entite";
import type { BibliothequeRepository } from "./bibliotheque-repository";
import { CLE_ANCIEN_FORMAT, migrerAncienFormat } from "./migration-ancien-format";

export const CLE_BIBLIOTHEQUE = "matchao.bibliotheque.v2";

export type DependancesBibliotheque = Readonly<{
  stockage: Stockage;
  synchronisation: SynchronisationOnglets;
  horloge: Horloge;
  generateur: GenerateurIdentifiant;
}>;

export class BibliothequeRepositoryLocale implements BibliothequeRepository {
  private readonly source: SourceObservable<Bibliotheque>;

  constructor(private readonly dependances: DependancesBibliotheque) {
    this.source = new SourceObservable(this.charger());
    dependances.synchronisation.surChangement(CLE_BIBLIOTHEQUE, () => this.source.publier(this.charger()));
  }

  lire(): Bibliotheque {
    return this.source.lire();
  }

  observer(abonne: Abonne): Desabonnement {
    return this.source.observer(abonne);
  }

  creerPlaylist(nom: string): Playlist {
    const playlist = creerPlaylist({ id: this.dependances.generateur.generer(), nom, maintenant: this.maintenant() });
    this.modifier((bibliotheque) => ajouterPlaylist(bibliotheque, playlist));
    return playlist;
  }

  renommerPlaylist(id: string, nom: string): void {
    this.modifierPlaylist(id, (playlist) => renommerPlaylist(playlist, nom, this.maintenant()));
  }

  supprimerPlaylist(id: string): void {
    this.modifier((bibliotheque) => supprimerPlaylist(bibliotheque, id));
  }

  ajouterMorceau(id: string, morceau: Morceau): void {
    this.modifierPlaylist(id, (playlist) => ajouterMorceau(playlist, morceau, this.maintenant()));
  }

  retirerMorceau(id: string, morceauId: string): void {
    this.modifierPlaylist(id, (playlist) => retirerMorceau(playlist, morceauId, this.maintenant()));
  }

  ajouterAHistorique(morceau: Morceau): void {
    this.modifier((bibliotheque) => ajouterAHistorique(bibliotheque, morceau));
  }

  effacerHistorique(): void {
    this.modifier(effacerHistorique);
  }

  toutEffacer(): void {
    this.source.publier(BIBLIOTHEQUE_VIDE);
    this.dependances.stockage.removeItem(CLE_BIBLIOTHEQUE);
  }

  private maintenant(): number {
    return this.dependances.horloge.maintenant();
  }

  private charger(): Bibliotheque {
    return lireBibliothequeStockee(this.lireTexteStocke(), this.maintenant());
  }

  private lireTexteStocke(): string | null {
    const { stockage } = this.dependances;
    const actuel = stockage.getItem(CLE_BIBLIOTHEQUE);
    const ancien = stockage.getItem(CLE_ANCIEN_FORMAT);
    if (actuel !== null || ancien === null) return actuel;
    const migre = migrerAncienFormat(ancien);
    if (migre === undefined) return null;
    stockage.setItem(CLE_BIBLIOTHEQUE, migre);
    stockage.removeItem(CLE_ANCIEN_FORMAT);
    return migre;
  }

  private modifierPlaylist(id: string, transformer: (playlist: Playlist) => Playlist): void {
    this.modifier((bibliotheque) => remplacerPlaylist(bibliotheque, transformer(exigerPlaylist(bibliotheque, id))));
  }

  private modifier(transformer: (bibliotheque: Bibliotheque) => Bibliotheque): void {
    const suivante = transformer(this.source.lire());
    this.source.publier(suivante);
    try {
      this.dependances.stockage.setItem(CLE_BIBLIOTHEQUE, ecrireBibliotheque(suivante));
    } catch {
      throw new StockageIndisponibleError();
    }
  }
}
