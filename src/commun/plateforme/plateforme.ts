const PROTOCOLE_BUREAU = "app:";
const CLASSE_BUREAU = "est-bureau";

const estApplicationBureau = (fenetre: Window): boolean => fenetre.location.protocol === PROTOCOLE_BUREAU;

const REQUETE_APPLICATION_INSTALLEE = "(display-mode: standalone)";

const estApplicationInstallee = (fenetre: Window): boolean =>
  ("standalone" in fenetre.navigator && fenetre.navigator.standalone === true) ||
  (typeof fenetre.matchMedia === "function" && fenetre.matchMedia(REQUETE_APPLICATION_INSTALLEE).matches);

const estApplicationNative = (fenetre: Window): boolean => "Capacitor" in fenetre || estApplicationBureau(fenetre);

export const marquerApplicationBureau = (fenetre: Window): void => {
  if (estApplicationBureau(fenetre)) fenetre.document.documentElement.classList.add(CLASSE_BUREAU);
};

export const bloquerZoomApplicationInstallee = (fenetre: Window): void => {
  if (!estApplicationInstallee(fenetre)) return;
  fenetre.document.addEventListener("gesturestart", (evenement) => {
    evenement.preventDefault();
  });
};

export const enregistrerServiceWorker = (fenetre: Window, estProduction: boolean): void => {
  const estCompatible = "serviceWorker" in fenetre.navigator && fenetre.isSecureContext;
  if (!estProduction || !estCompatible || estApplicationNative(fenetre)) return;
  fenetre.addEventListener("load", () => {
    fenetre.navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch((erreur: unknown) => {
      if (!(erreur instanceof Error)) throw erreur;
    });
  });
};
