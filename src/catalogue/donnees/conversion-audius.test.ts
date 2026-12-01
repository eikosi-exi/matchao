import { describe, expect, it } from "vitest";
import { AudiusFixtures } from "../fixtures/catalogue-fixtures";
import { convertirArtiste, convertirMorceau } from "./conversion-audius";

describe("convertirMorceau", () => {
  it("convertirMorceau_donneesValides_morceauComplet", () => {
    expect(convertirMorceau(AudiusFixtures.unMorceauBrut())).toEqual({
      id: "m1",
      titre: "Thé vert",
      artisteId: "a1",
      artisteNom: "Kyoto Beats",
      pochette: "https://images.test/m1-150.jpg",
      pochetteGrande: "https://images.test/m1-480.jpg",
      duree: 180,
      genre: "Lo-Fi",
      ecoutes: 1200,
    });
  });

  it("convertirMorceau_imageEnHttp_imageIgnoree", () => {
    const brut = AudiusFixtures.unMorceauBrut({ artwork: { "150x150": "http://images.test/x.jpg", "480x480": "javascript:alert(1)" } });

    expect(convertirMorceau(brut)).toMatchObject({ pochette: undefined, pochetteGrande: undefined });
  });

  it("convertirMorceau_valeursNumeriquesInvalides_ramenerAZero", () => {
    expect(convertirMorceau(AudiusFixtures.unMorceauBrut({ duration: -5, play_count: "beaucoup" }))).toMatchObject({ duree: 0, ecoutes: 0 });
  });

  it("convertirMorceau_titreAvecControles_titreNettoye", () => {
    expect(convertirMorceau(AudiusFixtures.unMorceauBrut({ title: " Thé\u0000 vert " }))?.titre).toBe("Thé vert");
  });

  it.each([
    ["pas un objet", "texte"],
    ["identifiant invalide", AudiusFixtures.unMorceauBrut({ id: "a b" })],
    ["titre vide", AudiusFixtures.unMorceauBrut({ title: "  " })],
    ["auteur absent", AudiusFixtures.unMorceauBrut({ user: undefined })],
    ["supprimé", AudiusFixtures.unMorceauBrut({ is_delete: true })],
    ["privé", AudiusFixtures.unMorceauBrut({ is_unlisted: true })],
    ["écoute réservée", AudiusFixtures.unMorceauBrut({ access: { stream: false } })],
  ])("convertirMorceau_%s_rejete", (_cas, brut) => {
    expect(convertirMorceau(brut)).toBeUndefined();
  });
});

describe("convertirArtiste", () => {
  it("convertirArtiste_donneesValides_artisteComplet", () => {
    expect(convertirArtiste(AudiusFixtures.unArtisteBrut())).toMatchObject({ id: "a1", nom: "Kyoto Beats", abonnes: 4200, estVerifie: true });
  });

  it("convertirArtiste_sansNom_utiliseLePseudo", () => {
    expect(convertirArtiste(AudiusFixtures.unArtisteBrut({ name: "" }))?.nom).toBe("kyotobeats");
  });

  it.each([
    ["désactivé", AudiusFixtures.unArtisteBrut({ is_deactivated: true })],
    ["sans nom ni pseudo", AudiusFixtures.unArtisteBrut({ name: "", handle: "" })],
    ["identifiant invalide", AudiusFixtures.unArtisteBrut({ id: 7 })],
  ])("convertirArtiste_%s_rejete", (_cas, brut) => {
    expect(convertirArtiste(brut)).toBeUndefined();
  });
});
