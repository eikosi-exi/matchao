import type { Artiste } from "../domaine/artiste";
import type { Morceau } from "../domaine/morceau";

export const MorceauFixtures = Object.freeze({
  unMorceau: (changements: Partial<Morceau> = {}): Morceau => ({
    id: "m1",
    titre: "Thé vert",
    artisteId: "a1",
    artisteNom: "Kyoto Beats",
    pochette: "https://images.test/m1-150.jpg",
    pochetteGrande: "https://images.test/m1-480.jpg",
    duree: 180,
    genre: "Lo-Fi",
    ecoutes: 1200,
    ...changements,
  }),
  plusieurs: (nombre: number): Morceau[] =>
    Array.from({ length: nombre }, (_, indice) =>
      MorceauFixtures.unMorceau({ id: `m${indice + 1}`, titre: `Morceau ${indice + 1}`, duree: 100 + indice }),
    ),
});

export const ArtisteFixtures = Object.freeze({
  unArtiste: (changements: Partial<Artiste> = {}): Artiste => ({
    id: "a1",
    nom: "Kyoto Beats",
    pseudo: "kyotobeats",
    photo: "https://images.test/a1-150.jpg",
    photoGrande: "https://images.test/a1-480.jpg",
    nombreMorceaux: 3,
    abonnes: 4200,
    estVerifie: true,
    ...changements,
  }),
});

export const AudiusFixtures = Object.freeze({
  unMorceauBrut: (changements: Record<string, unknown> = {}): Record<string, unknown> => ({
    id: "m1",
    title: "Thé vert",
    duration: 180,
    genre: "Lo-Fi",
    play_count: 1200,
    is_streamable: true,
    access: { stream: true },
    artwork: { "150x150": "https://images.test/m1-150.jpg", "480x480": "https://images.test/m1-480.jpg" },
    user: { id: "a1", name: "Kyoto Beats", handle: "kyotobeats" },
    ...changements,
  }),
  unArtisteBrut: (changements: Record<string, unknown> = {}): Record<string, unknown> => ({
    id: "a1",
    name: "Kyoto Beats",
    handle: "kyotobeats",
    track_count: 3,
    follower_count: 4200,
    is_verified: true,
    profile_picture: { "150x150": "https://images.test/a1-150.jpg", "480x480": "https://images.test/a1-480.jpg" },
    ...changements,
  }),
});
