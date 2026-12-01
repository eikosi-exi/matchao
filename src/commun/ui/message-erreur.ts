import { CatalogueIndisponibleError } from "../../catalogue/domaine/catalogue-indisponible-error";
import { textes } from "../textes";

export const traduireErreur = (erreur: unknown): string =>
  erreur instanceof CatalogueIndisponibleError ? textes.etats[erreur.raison] : textes.etats.inconnue;
