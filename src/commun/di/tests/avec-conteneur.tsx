import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, Route, Routes } from "react-router";
import { vi } from "vitest";
import { BibliothequeRepositoryLocale } from "../../../bibliotheque/donnees/bibliotheque-repository-locale";
import type { CatalogueRepository } from "../../../catalogue/donnees/catalogue-repository";
import { FauxCatalogueRepository } from "../../../catalogue/fixtures/faux-catalogue-repository";
import { LecteurRepositoryAudio } from "../../../lecteur/donnees/lecteur-repository-audio";
import { FaussesPreferences, FausseSessionMedia, FausseSortieAudio } from "../../../lecteur/fixtures/faux-lecteur";
import { Notifications } from "../../notifications/notifications";
import { FausseHorloge, FausseSynchronisation, FauxGenerateur, FauxStockage, melangerEnInversant } from "../../tests/faux-objets";
import { InterfaceProvider, type ActionsInterface } from "../../ui/InterfaceContexte";
import { ConteneurProvider } from "../ConteneurContexte";
import type { ConteneurDependances } from "../conteneur-dependances";

export type EnvironnementTest = Readonly<{
  conteneur: ConteneurDependances;
  sortie: FausseSortieAudio;
  stockage: FauxStockage;
}>;

export const creerEnvironnementTest = (catalogue: CatalogueRepository = new FauxCatalogueRepository()): EnvironnementTest => {
  const stockage = new FauxStockage();
  const horloge = new FausseHorloge();
  const sortie = new FausseSortieAudio();
  const bibliotheque = new BibliothequeRepositoryLocale({
    stockage,
    synchronisation: new FausseSynchronisation(),
    horloge,
    generateur: new FauxGenerateur(),
  });
  const lecteur = new LecteurRepositoryAudio({
    sortie,
    session: new FausseSessionMedia(),
    preferences: new FaussesPreferences(),
    melanger: melangerEnInversant,
    adresseLecture: (id) => catalogue.adresseLecture(id),
    surMorceauLance: (morceau) => bibliotheque.ajouterAHistorique(morceau),
  });
  const notifications = new Notifications(() => undefined);
  return { conteneur: Object.freeze({ catalogue, bibliotheque, lecteur, notifications, horloge }), sortie, stockage };
};

export type OptionsRendu = Readonly<{
  environnement?: EnvironnementTest;
  chemin?: string;
  motif?: string;
  actions?: ActionsInterface;
}>;

export const AUTRE_PAGE = "Autre page";

export const rendreAvecConteneur = (element: ReactElement, options: OptionsRendu = {}) => {
  const environnement = options.environnement ?? creerEnvironnementTest();
  const actions = options.actions ?? { ouvrirAjout: vi.fn(), ouvrirLecteur: vi.fn() };
  const rendu = render(
    <ConteneurProvider conteneur={environnement.conteneur}>
      <InterfaceProvider actions={actions}>
        <MemoryRouter initialEntries={[options.chemin ?? "/"]}>
          <Routes>
            <Route path={options.motif ?? "/"} element={element} />
            <Route path="*" element={<p>{AUTRE_PAGE}</p>} />
          </Routes>
        </MemoryRouter>
      </InterfaceProvider>
    </ConteneurProvider>,
  );
  return { ...rendu, ...environnement, actions };
};
