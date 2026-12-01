import { createContext, useContext, type ReactNode } from "react";
import type { ConteneurDependances } from "./conteneur-dependances";

export class ConteneurAbsentError extends Error {
  constructor() {
    super("ConteneurProvider manquant au-dessus de ce composant");
    this.name = "ConteneurAbsentError";
  }
}

const ConteneurContexte = createContext<ConteneurDependances | undefined>(undefined);

type ConteneurProps = Readonly<{ conteneur: ConteneurDependances; children: ReactNode }>;

export const ConteneurProvider = ({ conteneur, children }: ConteneurProps) => (
  <ConteneurContexte.Provider value={conteneur}>{children}</ConteneurContexte.Provider>
);

export const useConteneur = (): ConteneurDependances => {
  const conteneur = useContext(ConteneurContexte);
  if (conteneur === undefined) throw new ConteneurAbsentError();
  return conteneur;
};
