import { estEnregistrement } from "../../commun/validation/valeurs";

export const CLE_ANCIEN_FORMAT = "matchao.library.v1";

const CORRESPONDANCE_MORCEAU = Object.freeze({
  id: "id",
  title: "titre",
  artistId: "artisteId",
  artistName: "artisteNom",
  artwork: "pochette",
  artworkLarge: "pochetteGrande",
  duration: "duree",
  genre: "genre",
  plays: "ecoutes",
});

const CORRESPONDANCE_PLAYLIST = Object.freeze({
  id: "id",
  name: "nom",
  createdAt: "creeLe",
  updatedAt: "modifieLe",
});

const renommerCles = (brut: unknown, correspondance: Readonly<Record<string, string>>): Record<string, unknown> => {
  if (!estEnregistrement(brut)) return {};
  return Object.fromEntries(
    Object.entries(correspondance).map(([ancienne, nouvelle]) => [nouvelle, brut[ancienne]]),
  );
};

const migrerMorceaux = (brut: unknown): unknown[] =>
  Array.isArray(brut) ? brut.map((morceau) => renommerCles(morceau, CORRESPONDANCE_MORCEAU)) : [];

const migrerPlaylist = (brut: unknown): Record<string, unknown> => ({
  ...renommerCles(brut, CORRESPONDANCE_PLAYLIST),
  morceaux: estEnregistrement(brut) ? migrerMorceaux(brut.tracks) : [],
});

export const migrerAncienFormat = (texte: string): string | undefined => {
  try {
    const brut: unknown = JSON.parse(texte);
    if (!estEnregistrement(brut)) return undefined;
    const playlists = Array.isArray(brut.playlists) ? brut.playlists.map(migrerPlaylist) : [];
    return JSON.stringify({ playlists, historique: migrerMorceaux(brut.recent) });
  } catch {
    return undefined;
  }
};
