import { createContext, useContext, type ReactNode } from "react";
import type { Morceau } from "../../catalogue/domaine/morceau";

export type ActionsInterface = Readonly<{
  ouvrirAjout: (morceau: Morceau) => void;
  ouvrirLecteur: () => void;
}>;

export class InterfaceAbsenteError extends Error {
  constructor() {
    super("InterfaceProvider manquant au-dessus de ce composant");
    this.name = "InterfaceAbsenteError";
  }
}

const InterfaceContexte = createContext<ActionsInterface | undefined>(undefined);

type InterfaceProps = Readonly<{ actions: ActionsInterface; children: ReactNode }>;

export const InterfaceProvider = ({ actions, children }: InterfaceProps) => (
  <InterfaceContexte.Provider value={actions}>{children}</InterfaceContexte.Provider>
);

export const useInterface = (): ActionsInterface => {
  const actions = useContext(InterfaceContexte);
  if (actions === undefined) throw new InterfaceAbsenteError();
  return actions;
};
