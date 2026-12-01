import { describe, expect, it } from "vitest";
import { formaterDuree, formaterDureeTotale } from "./duree";

describe("formaterDuree", () => {
  it.each([
    [0, "0:00"],
    [65, "1:05"],
    [3725, "1:02:05"],
    [-3, "0:00"],
    [Number.NaN, "0:00"],
  ])("formaterDuree_%s_%s", (secondes, attendu) => {
    expect(formaterDuree(secondes)).toBe(attendu);
  });

  it.each([
    [600, "10 min"],
    [3600, "1 h"],
    [5400, "1 h 30 min"],
  ])("formaterDureeTotale_%s_%s", (secondes, attendu) => {
    expect(formaterDureeTotale(secondes)).toBe(attendu);
  });
});
