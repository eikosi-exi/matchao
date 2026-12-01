import { describe, expect, it, vi } from "vitest";
import { SourceObservable } from "./source-observable";

describe("SourceObservable", () => {
  it("publier_memeValeur_neNotifiePas", () => {
    const source = new SourceObservable(1);
    const abonne = vi.fn();
    const desabonner = source.observer(abonne);

    source.publier(1);
    source.publier(2);
    desabonner();
    source.publier(3);

    expect(abonne).toHaveBeenCalledTimes(1);
  });
});
