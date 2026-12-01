import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App, creerRouteur } from "./App";
import { ConteneurProvider } from "./commun/di/ConteneurContexte";
import { creerConteneurDependances } from "./commun/di/conteneur-dependances";
import { bloquerZoomApplicationInstallee, enregistrerServiceWorker, marquerApplicationBureau } from "./commun/plateforme/plateforme";
import "./styles/tokens.css";
import "./styles/typographie.css";
import "./styles/global.css";
import "./styles/composants.css";
import "./styles/etats.css";

export class RacineAbsenteError extends Error {
  constructor() {
    super("Élément racine #root introuvable");
    this.name = "RacineAbsenteError";
  }
}

const racine = document.getElementById("root");
if (racine === null) throw new RacineAbsenteError();

marquerApplicationBureau(window);
bloquerZoomApplicationInstallee(window);
createRoot(racine).render(
  <StrictMode>
    <ConteneurProvider conteneur={creerConteneurDependances(window)}>
      <App routeur={creerRouteur()} />
    </ConteneurProvider>
  </StrictMode>,
);
enregistrerServiceWorker(window, import.meta.env.PROD);
