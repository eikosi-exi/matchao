import { aDesMorceaux, type Artiste } from "../domaine/artiste";
import { CatalogueIndisponibleError } from "../domaine/catalogue-indisponible-error";
import { ElementIntrouvableError } from "../domaine/element-introuvable-error";
import type { Genre } from "../domaine/genre";
import { estIdentifiantValide } from "../domaine/identifiant";
import { retirerDoublons, type Morceau } from "../domaine/morceau";
import { estRechercheVide, normaliserRecherche } from "../domaine/recherche";
import { estEnregistrement, lireListe } from "../../commun/validation/valeurs";
import type { CatalogueRepository, SuiviChargement } from "./catalogue-repository";
import { convertirArtiste, convertirMorceau } from "./conversion-audius";

export type Requeter = (adresse: string, options: RequestInit) => Promise<Response>;

export const ADRESSE_API_AUDIUS = "https://api.audius.co/v1";
const NOM_APPLICATION = "matchao";
const DELAI_MAXIMAL = 12_000;
const DUREE_CACHE = 5 * 60_000;
const TAILLE_MAXIMALE_CACHE = 200;
const TAILLE_PAGE = 100;
const MAXIMUM_MORCEAUX_ARTISTE = 2000;
const NOMBRE_MORCEAUX_RECHERCHE = 50;
const NOMBRE_ARTISTES_RECHERCHE = 12;
const NOMBRE_TENDANCES = 50;
const STATUT_INTROUVABLE = 404;

type Parametres = Readonly<Record<string, string | number>>;
type EntreeCache = Readonly<{ date: number; donnees: unknown }>;

export class CatalogueRepositoryAudius implements CatalogueRepository {
  private readonly cache = new Map<string, EntreeCache>();

  constructor(
    private readonly requeter: Requeter,
    private readonly maintenant: () => number,
  ) {}

  async rechercherMorceaux(recherche: string, signal: AbortSignal): Promise<readonly Morceau[]> {
    if (estRechercheVide(recherche)) return [];
    const parametres = { query: normaliserRecherche(recherche), limit: NOMBRE_MORCEAUX_RECHERCHE };
    return lireListe(await this.obtenir("/tracks/search", parametres, signal), convertirMorceau);
  }

  async rechercherArtistes(recherche: string, signal: AbortSignal): Promise<readonly Artiste[]> {
    if (estRechercheVide(recherche)) return [];
    const parametres = { query: normaliserRecherche(recherche), limit: NOMBRE_ARTISTES_RECHERCHE };
    return lireListe(await this.obtenir("/users/search", parametres, signal), convertirArtiste).filter(aDesMorceaux);
  }

  async listerTendances(genre: Genre | undefined, signal: AbortSignal): Promise<readonly Morceau[]> {
    const base = { time: "week", limit: NOMBRE_TENDANCES };
    const parametres = genre === undefined ? base : { ...base, genre: genre.source };
    return lireListe(await this.obtenir("/tracks/trending", parametres, signal), convertirMorceau);
  }

  async trouverArtiste(id: string, signal: AbortSignal): Promise<Artiste> {
    const artiste = convertirArtiste(await this.obtenir(`/users/${this.encoderIdentifiant(id)}`, {}, signal));
    if (artiste === undefined) throw new ElementIntrouvableError(id);
    return artiste;
  }

  async listerMorceauxArtiste(id: string, suivi: SuiviChargement, signal: AbortSignal): Promise<readonly Morceau[]> {
    const chemin = `/users/${this.encoderIdentifiant(id)}/tracks`;
    let morceaux: readonly Morceau[] = [];
    for (let decalage = 0; decalage < MAXIMUM_MORCEAUX_ARTISTE; decalage += TAILLE_PAGE) {
      const page = await this.obtenir(chemin, { limit: TAILLE_PAGE, offset: decalage, sort: "plays" }, signal);
      morceaux = retirerDoublons([...morceaux, ...lireListe(page, convertirMorceau)]);
      suivi(morceaux);
      if (!Array.isArray(page) || page.length < TAILLE_PAGE) break;
    }
    return morceaux;
  }

  adresseLecture(id: string): string {
    return `${ADRESSE_API_AUDIUS}/tracks/${this.encoderIdentifiant(id)}/stream?app_name=${NOM_APPLICATION}`;
  }

  private encoderIdentifiant(id: string): string {
    if (!estIdentifiantValide(id)) throw new ElementIntrouvableError(id);
    return encodeURIComponent(id);
  }

  private construireAdresse(chemin: string, parametres: Parametres): string {
    const adresse = new URL(ADRESSE_API_AUDIUS + chemin);
    Object.entries(parametres).forEach(([cle, valeur]) => adresse.searchParams.set(cle, String(valeur)));
    adresse.searchParams.set("app_name", NOM_APPLICATION);
    return adresse.href;
  }

  private async obtenir(chemin: string, parametres: Parametres, signal: AbortSignal): Promise<unknown> {
    const adresse = this.construireAdresse(chemin, parametres);
    const enCache = this.cache.get(adresse);
    if (enCache !== undefined && this.maintenant() - enCache.date < DUREE_CACHE) return enCache.donnees;
    const donnees = await this.telecharger(adresse, signal);
    this.memoriser(adresse, donnees);
    return donnees;
  }

  private memoriser(adresse: string, donnees: unknown): void {
    this.cache.set(adresse, { date: this.maintenant(), donnees });
    const plusAncienne = this.cache.keys().next();
    if (this.cache.size > TAILLE_MAXIMALE_CACHE && plusAncienne.done !== true) this.cache.delete(plusAncienne.value);
  }

  private async telecharger(adresse: string, signal: AbortSignal): Promise<unknown> {
    const reponse = await this.envoyer(adresse, signal);
    if (reponse.status === STATUT_INTROUVABLE) throw new ElementIntrouvableError(adresse);
    if (!reponse.ok) throw new CatalogueIndisponibleError("service");
    if (!(reponse.headers.get("content-type") ?? "").includes("application/json")) {
      throw new CatalogueIndisponibleError("reponse");
    }
    const corps: unknown = await reponse.json().catch(() => undefined);
    if (!estEnregistrement(corps)) throw new CatalogueIndisponibleError("reponse");
    return corps.data;
  }

  private async envoyer(adresse: string, signal: AbortSignal): Promise<Response> {
    const controleur = new AbortController();
    const minuterie = setTimeout(() => controleur.abort(), DELAI_MAXIMAL);
    const relayerAnnulation = () => controleur.abort();
    signal.addEventListener("abort", relayerAnnulation, { once: true });
    try {
      return await this.requeter(adresse, {
        signal: controleur.signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        mode: "cors",
        headers: { Accept: "application/json" },
      });
    } catch (erreur) {
      if (signal.aborted) throw erreur;
      throw new CatalogueIndisponibleError("connexion");
    } finally {
      clearTimeout(minuterie);
      signal.removeEventListener("abort", relayerAnnulation);
    }
  }
}
