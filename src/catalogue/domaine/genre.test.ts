import { describe, expect, it } from "vitest";
import { GENRES, SLUGS_GENRES, estSlugGenre, trouverGenre } from "./genre";

describe("genre", () => {
  it("GENRES_chaqueSlug_aUneSource", () => {
    expect(GENRES.map((genre) => genre.slug)).toEqual([...SLUGS_GENRES]);
    expect(GENRES.every((genre) => genre.source.length > 0)).toBe(true);
  });

  it("trouverGenre_slugConnu_renvoieLaSource", () => {
    expect(trouverGenre("hiphop")?.source).toBe("Hip-Hop/Rap");
  });

  it("trouverGenre_slugInconnu_indefini", () => {
    expect(trouverGenre("polka")).toBeUndefined();
  });

  it("estSlugGenre_valeurs_reconnaitSeulementLesSlugs", () => {
    expect([estSlugGenre("jazz"), estSlugGenre("Jazz")]).toEqual([true, false]);
  });
});
