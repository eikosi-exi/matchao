export type RaisonIndisponibilite = "connexion" | "service" | "reponse";

export class CatalogueIndisponibleError extends Error {
  constructor(readonly raison: RaisonIndisponibilite) {
    super(`Catalogue indisponible : ${raison}`);
    this.name = "CatalogueIndisponibleError";
  }
}
