export class ElementIntrouvableError extends Error {
  constructor(readonly identifiant: string) {
    super(`Élément introuvable : ${identifiant}`);
    this.name = "ElementIntrouvableError";
  }
}
