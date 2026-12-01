import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELAI_SAISIE, useSaisieRecherche } from "./useSaisieRecherche";

describe("useSaisieRecherche", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("modifier_apresLeDelai_publieLaRechercheNormalisee", () => {
    const publier = vi.fn();
    const { result } = renderHook(() => useSaisieRecherche("", publier));

    act(() => result.current.modifier("  daft   punk "));
    act(() => vi.advanceTimersByTime(DELAI_SAISIE));

    expect(publier).toHaveBeenCalledWith("daft punk");
  });

  it("modifier_avantLeDelai_nePubliePasEncore", () => {
    const publier = vi.fn();
    const { result } = renderHook(() => useSaisieRecherche("", publier));

    act(() => result.current.modifier("jazz"));
    act(() => vi.advanceTimersByTime(DELAI_SAISIE - 1));

    expect(publier).not.toHaveBeenCalled();
  });

  it("valider_saisieEnCours_publieImmediatement", () => {
    const publier = vi.fn();
    const { result } = renderHook(() => useSaisieRecherche("", publier));

    act(() => result.current.modifier("rock"));
    act(() => result.current.valider());

    expect(publier).toHaveBeenCalledWith("rock");
  });

  it("rechercheExterne_retourArriere_resynchroniseLaSaisie", () => {
    const { result, rerender } = renderHook(({ recherche }) => useSaisieRecherche(recherche, vi.fn()), {
      initialProps: { recherche: "jazz" },
    });

    rerender({ recherche: "pop" });

    expect(result.current.saisie).toBe("pop");
  });
});
