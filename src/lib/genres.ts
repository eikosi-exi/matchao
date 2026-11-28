export interface Genre {
  slug: string;
  label: string;
  /** Nom du genre côté catalogue. */
  source: string;
  description: string;
  colors: [string, string];
}

export const GENRES: Genre[] = [
  { slug: 'lofi', label: 'Lo-Fi', source: 'Lo-Fi', description: 'Beats feutrés pour se concentrer ou décrocher.', colors: ['#8fbf5a', '#24361a'] },
  { slug: 'electro', label: 'Électro', source: 'Electronic', description: 'Synthés, basses et énergie électronique.', colors: ['#5fb38a', '#0f2a20'] },
  { slug: 'hiphop', label: 'Hip-Hop', source: 'Hip-Hop/Rap', description: 'Flows, punchlines et prods qui cognent.', colors: ['#c2d86a', '#33380f'] },
  { slug: 'pop', label: 'Pop', source: 'Pop', description: 'Refrains qui restent en tête.', colors: ['#a8d88c', '#1f3d22'] },
  { slug: 'rnb', label: 'R&B / Soul', source: 'R&B/Soul', description: 'Voix soyeuses et grooves chaleureux.', colors: ['#d4b86a', '#3a2c10'] },
  { slug: 'house', label: 'House', source: 'House', description: 'Le 4/4 qui fait danser jusqu’au matin.', colors: ['#6fcf97', '#0e3322'] },
  { slug: 'techno', label: 'Techno', source: 'Techno', description: 'Hypnotique, sombre et répétitif.', colors: ['#7d9a5c', '#101a0c'] },
  { slug: 'rock', label: 'Rock', source: 'Rock', description: 'Guitares saturées et batteries lourdes.', colors: ['#b7a35a', '#2b240c'] },
  { slug: 'jazz', label: 'Jazz', source: 'Jazz', description: 'Improvisations, cuivres et swing.', colors: ['#9fbf8a', '#1b2a17'] },
  { slug: 'ambient', label: 'Ambient', source: 'Ambient', description: 'Nappes et textures pour respirer.', colors: ['#7fc1b0', '#10282a'] },
  { slug: 'trap', label: 'Trap', source: 'Trap', description: 'Hi-hats rapides et 808 profondes.', colors: ['#a5c25a', '#1a220a'] },
  { slug: 'latin', label: 'Latino', source: 'Latin', description: 'Reggaeton, cumbia et rythmes ensoleillés.', colors: ['#d9c96a', '#3b330c'] },
  { slug: 'alternative', label: 'Alternative', source: 'Alternative', description: 'Hors des sentiers battus.', colors: ['#8fae7a', '#18231a'] },
  { slug: 'dnb', label: 'Drum & Bass', source: 'Drum & Bass', description: 'Breakbeats rapides et basses roulantes.', colors: ['#6ab87a', '#0c2412'] },
  { slug: 'classical', label: 'Classique', source: 'Classical', description: 'Orchestres, pianos et grandes œuvres.', colors: ['#c8d8a8', '#2a3320'] },
  { slug: 'acoustic', label: 'Acoustique', source: 'Acoustic', description: 'Guitare, voix, et rien d’autre.', colors: ['#b5cf8a', '#26301a'] },
];

export const genreBySlug = (slug: string) => GENRES.find((g) => g.slug === slug);
