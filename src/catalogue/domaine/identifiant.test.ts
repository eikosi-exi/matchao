import { describe, expect, it } from "vitest";
import { estIdentifiantValide } from "./identifiant";

describe("identifiant", () => {
  it("estIdentifiantValide_formats_accepteAlphanumeriqueSeulement", () => {
    expect(["aB3", "", "a/b", "x".repeat(33), 42].map(estIdentifiantValide)).toEqual([true, false, false, false, false]);
  });
});
