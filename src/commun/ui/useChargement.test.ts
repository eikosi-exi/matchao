import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useChargement } from "./useChargement";

describe("useChargement", () => {
  it("charger_promesseResolue_etatSucces", async () => {
    const { result } = renderHook(() => useChargement("cle", () => Promise.resolve(42)));

    expect(result.current.etat.statut).toBe("chargement");
    await waitFor(() => expect(result.current.etat).toEqual({ statut: "succes", donnees: 42 }));
  });

  it("charger_promesseRejetee_etatErreur", async () => {
    const erreur = new Error("panne");

    const { result } = renderHook(() => useChargement("cle", () => Promise.reject(erreur)));

    await waitFor(() => expect(result.current.etat).toEqual({ statut: "erreur", erreur }));
  });

  it("reessayer_apresErreur_relanceLeChargement", async () => {
    const charger = vi.fn().mockRejectedValueOnce(new Error("panne")).mockResolvedValueOnce("ok");
    const { result } = renderHook(() => useChargement("cle", charger));
    await waitFor(() => expect(result.current.etat.statut).toBe("erreur"));

    act(() => result.current.reessayer());

    await waitFor(() => expect(result.current.etat).toEqual({ statut: "succes", donnees: "ok" }));
  });

  it("changerDeCle_chargementPrecedentAnnule", async () => {
    const signaux: AbortSignal[] = [];
    const { rerender } = renderHook(({ cle }) => useChargement(cle, (signal) => {
      signaux.push(signal);
      return new Promise(() => undefined);
    }), { initialProps: { cle: "a" } });

    rerender({ cle: "b" });

    await waitFor(() => expect(signaux[0]?.aborted).toBe(true));
  });
});
