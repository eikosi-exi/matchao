import { describe, expect, it, vi } from "vitest";
import { DUREE_AFFICHAGE_NOTIFICATION, Notifications } from "./notifications";

describe("Notifications", () => {
  it("publier_message_visiblePuisRetireApresLeDelai", () => {
    vi.useFakeTimers();
    const notifications = new Notifications((action, delai) => setTimeout(action, delai));

    notifications.publier("Bonjour");
    expect(notifications.lire().map((notification) => notification.message)).toEqual(["Bonjour"]);
    vi.advanceTimersByTime(DUREE_AFFICHAGE_NOTIFICATION);

    expect(notifications.lire()).toEqual([]);
    vi.useRealTimers();
  });

  it("publier_plusieursMessages_garderLesTroisDerniers", () => {
    const notifications = new Notifications(() => undefined);

    ["a", "b", "c", "d"].forEach((message) => notifications.publier(message));

    expect(notifications.lire().map((notification) => notification.message)).toEqual(["b", "c", "d"]);
  });
});
