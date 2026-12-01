import { describe, expect, it } from "vitest";
import { MorceauFixtures } from "../../catalogue/fixtures/catalogue-fixtures";
import { MorceauDejaPresentError } from "./morceau-deja-present-error";
import { NomPlaylistInvalideError } from "./nom-playlist-invalide-error";
import {
  LONGUEUR_MAXIMALE_NOM,
  NOMBRE_MAXIMAL_MORCEAUX,
  ajouterMorceau,
  contientMorceau,
  creerPlaylist,
  nettoyerNom,
  renommerPlaylist,
  retirerMorceau,
  type Playlist,
} from "./playlist";
import { PlaylistPleineError } from "./playlist-pleine-error";

const MAINTENANT = 1_000;
const unePlaylist = (): Playlist => creerPlaylist({ id: "playlist-0001", nom: "Soir", maintenant: MAINTENANT });

describe("nettoyerNom", () => {
  it("nettoyerNom_espacesEtControles_normalise", () => {
    expect(nettoyerNom("  Mon\u0007   mix \n ")).toBe("Mon mix");
  });

  it("nettoyerNom_tropLong_tronque", () => {
    expect(nettoyerNom("a".repeat(200))).toHaveLength(LONGUEUR_MAXIMALE_NOM);
  });
});

describe("creerPlaylist", () => {
  it("creerPlaylist_nomVide_leveException", () => {
    expect(() => creerPlaylist({ id: "playlist-0001", nom: "   ", maintenant: MAINTENANT })).toThrow(NomPlaylistInvalideError);
  });

  it("creerPlaylist_nomValide_playlistVideDatee", () => {
    const playlist = unePlaylist();

    expect(playlist).toEqual({ id: "playlist-0001", nom: "Soir", morceaux: [], creeLe: MAINTENANT, modifieLe: MAINTENANT });
  });
});

describe("renommerPlaylist", () => {
  it("renommerPlaylist_nomValide_metAJourNomEtDate", () => {
    const renommee = renommerPlaylist(unePlaylist(), "Matin", 2_000);

    expect(renommee.nom).toBe("Matin");
    expect(renommee.modifieLe).toBe(2_000);
  });

  it("renommerPlaylist_nomVide_leveException", () => {
    expect(() => renommerPlaylist(unePlaylist(), "", 2_000)).toThrow(NomPlaylistInvalideError);
  });
});

describe("ajouterMorceau", () => {
  it("ajouterMorceau_nouveauMorceau_ajouteEnFin", () => {
    const playlist = ajouterMorceau(unePlaylist(), MorceauFixtures.unMorceau(), 2_000);

    expect(contientMorceau(playlist, "m1")).toBe(true);
    expect(playlist.modifieLe).toBe(2_000);
  });

  it("ajouterMorceau_dejaPresent_leveException", () => {
    const playlist = ajouterMorceau(unePlaylist(), MorceauFixtures.unMorceau(), 2_000);

    expect(() => ajouterMorceau(playlist, MorceauFixtures.unMorceau(), 3_000)).toThrow(MorceauDejaPresentError);
  });

  it("ajouterMorceau_playlistPleine_leveException", () => {
    const pleine = { ...unePlaylist(), morceaux: MorceauFixtures.plusieurs(NOMBRE_MAXIMAL_MORCEAUX) };

    expect(() => ajouterMorceau(pleine, MorceauFixtures.unMorceau({ id: "nouveau" }), 2_000)).toThrow(PlaylistPleineError);
  });
});

describe("retirerMorceau", () => {
  it("retirerMorceau_morceauPresent_leRetire", () => {
    const playlist = ajouterMorceau(unePlaylist(), MorceauFixtures.unMorceau(), 2_000);

    expect(contientMorceau(retirerMorceau(playlist, "m1", 3_000), "m1")).toBe(false);
  });
});
