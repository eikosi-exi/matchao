import { useCallback, useMemo, useRef, useState } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import { FeuilleAjoutPlaylist } from "./bibliotheque/ui/FeuilleAjoutPlaylist";
import type { Morceau } from "./catalogue/domaine/morceau";
import { useConteneur } from "./commun/di/ConteneurContexte";
import { textes } from "./commun/textes";
import { InterfaceProvider, type ActionsInterface } from "./commun/ui/InterfaceContexte";
import { ZoneNotifications } from "./commun/ui/ZoneNotifications";
import { BarreLecteur } from "./lecteur/ui/BarreLecteur";
import { LecteurPleinEcran } from "./lecteur/ui/LecteurPleinEcran";
import { useIncidentsLecture, useMorceauCourant } from "./lecteur/ui/useLecteur";
import { NavigationPrincipale } from "./navigation/ui/NavigationPrincipale";

export const IDENTIFIANT_CONTENU = "contenu";

export const Coquille = () => {
  const { lecteur, notifications } = useConteneur();
  const [morceauAAjouter, setMorceauAAjouter] = useState<Morceau>();
  const [lecteurOuvert, setLecteurOuvert] = useState(false);
  const contenu = useRef<HTMLElement>(null);
  const aUnMorceau = useMorceauCourant(lecteur) !== undefined;
  useIncidentsLecture(lecteur, notifications);

  const fermerAjout = useCallback(() => setMorceauAAjouter(undefined), []);
  const fermerLecteur = useCallback(() => setLecteurOuvert(false), []);
  const actions = useMemo<ActionsInterface>(
    () => ({ ouvrirAjout: setMorceauAAjouter, ouvrirLecteur: () => setLecteurOuvert(true) }),
    [],
  );

  return (
    <InterfaceProvider actions={actions}>
      <div className={`coquille${aUnMorceau ? " coquille--avec-lecteur" : ""}`}>
        <a
          className="lien-evitement texte-bouton"
          href={`#${IDENTIFIANT_CONTENU}`}
          onClick={(evenement) => {
            evenement.preventDefault();
            contenu.current?.focus();
          }}
        >
          {textes.application.allerAuContenu}
        </a>
        <NavigationPrincipale />
        <main ref={contenu} className="coquille__contenu" id={IDENTIFIANT_CONTENU} tabIndex={-1}>
          <Outlet />
        </main>
        <BarreLecteur />
        <LecteurPleinEcran estOuvert={lecteurOuvert} onFermer={fermerLecteur} />
        <FeuilleAjoutPlaylist morceau={morceauAAjouter} onFermer={fermerAjout} />
        <ZoneNotifications notifications={notifications} />
      </div>
      <ScrollRestoration />
    </InterfaceProvider>
  );
};
