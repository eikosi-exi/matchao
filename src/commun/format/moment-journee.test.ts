import { describe, expect, it } from "vitest";
import { determinerMomentJournee } from "./moment-journee";

describe("determinerMomentJournee", () => {
  it("determinerMomentJournee_heures_nuitJourSoir", () => {
    expect([3, 12, 21].map(determinerMomentJournee)).toEqual(["nuit", "jour", "soir"]);
  });
});
