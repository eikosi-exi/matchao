import type { Morceau } from "../../catalogue/domaine/morceau";
import type { Abonne, Desabonnement } from "../../commun/etat/source-observable";
import type { Bibliotheque } from "../domaine/bibliotheque";
import type { Playlist } from "../domaine/playlist";

export interface BibliothequeRepository {
  lire(): Bibliotheque;
  observer(abonne: Abonne): Desabonnement;
  creerPlaylist(nom: string): Playlist;
  renommerPlaylist(id: string, nom: string): void;
  supprimerPlaylist(id: string): void;
  ajouterMorceau(id: string, morceau: Morceau): void;
  retirerMorceau(id: string, morceauId: string): void;
  ajouterAHistorique(morceau: Morceau): void;
  effacerHistorique(): void;
  toutEffacer(): void;
}
