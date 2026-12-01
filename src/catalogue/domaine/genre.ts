export const SLUGS_GENRES = [
  "lofi",
  "electro",
  "hiphop",
  "pop",
  "rnb",
  "house",
  "techno",
  "rock",
  "jazz",
  "ambient",
  "trap",
  "latin",
  "alternative",
  "dnb",
  "classique",
  "acoustique",
] as const;

export type SlugGenre = (typeof SLUGS_GENRES)[number];

export type Genre = Readonly<{ slug: SlugGenre; source: string }>;

const SOURCES_GENRES = Object.freeze({
  lofi: "Lo-Fi",
  electro: "Electronic",
  hiphop: "Hip-Hop/Rap",
  pop: "Pop",
  rnb: "R&B/Soul",
  house: "House",
  techno: "Techno",
  rock: "Rock",
  jazz: "Jazz",
  ambient: "Ambient",
  trap: "Trap",
  latin: "Latin",
  alternative: "Alternative",
  dnb: "Drum & Bass",
  classique: "Classical",
  acoustique: "Acoustic",
} satisfies Record<SlugGenre, string>);

export const GENRES: readonly Genre[] = Object.freeze(SLUGS_GENRES.map((slug) => ({ slug, source: SOURCES_GENRES[slug] })));

export const estSlugGenre = (valeur: string): valeur is SlugGenre => SLUGS_GENRES.some((slug) => slug === valeur);

export const trouverGenre = (slug: string): Genre | undefined => GENRES.find((genre) => genre.slug === slug);
