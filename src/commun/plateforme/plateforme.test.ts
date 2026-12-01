import { afterEach, describe, expect, it, vi } from "vitest";
import { bloquerZoomApplicationInstallee } from "./plateforme";

const simulerAffichage = (estInstallee: boolean) => {
  vi.stubGlobal("matchMedia", (requete: string) => ({ matches: estInstallee, media: requete }));
  return vi.spyOn(document, "addEventListener").mockImplementation(() => undefined);
};

describe("plateforme", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("bloquerZoomApplicationInstallee_applicationInstallee_bloqueLePincement", () => {
    const ecoute = simulerAffichage(true);

    bloquerZoomApplicationInstallee(window);

    const reaction = ecoute.mock.calls[0]?.[1];
    const evenement = new Event("gesturestart", { cancelable: true });
    if (typeof reaction === "function") reaction(evenement);
    expect(ecoute.mock.calls[0]?.[0]).toBe("gesturestart");
    expect(evenement.defaultPrevented).toBe(true);
  });

  it("bloquerZoomApplicationInstallee_navigateur_laisseLePincement", () => {
    const ecoute = simulerAffichage(false);

    bloquerZoomApplicationInstallee(window);

    expect(ecoute).not.toHaveBeenCalled();
  });
});
