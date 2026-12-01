import type { SlugGenre } from "./catalogue/domaine/genre";

export const PARAMETRE_RECHERCHE = "q";
export const PARAMETRE_RENOMMER = "renommer";

export const MOTIFS_ROUTES = Object.freeze({
  accueil: "/",
  recherche: "/recherche",
  artiste: "/artiste/:id",
  mix: "/mix/:slug",
  bibliotheque: "/bibliotheque",
  playlist: "/playlist/:id",
});

export const cheminAccueil = (): string => MOTIFS_ROUTES.accueil;

export const cheminRecherche = (recherche = ""): string =>
  recherche === "" ? MOTIFS_ROUTES.recherche : `${MOTIFS_ROUTES.recherche}?${new URLSearchParams({ [PARAMETRE_RECHERCHE]: recherche })}`;

export const cheminArtiste = (id: string): string => `/artiste/${encodeURIComponent(id)}`;

export const cheminMix = (slug: SlugGenre): string => `/mix/${slug}`;

export const cheminBibliotheque = (): string => MOTIFS_ROUTES.bibliotheque;

export const cheminPlaylist = (id: string, renommer = false): string =>
  renommer ? `/playlist/${encodeURIComponent(id)}?${PARAMETRE_RENOMMER}=1` : `/playlist/${encodeURIComponent(id)}`;
