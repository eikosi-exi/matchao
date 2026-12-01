const FORMAT_IDENTIFIANT = /^[A-Za-z0-9]{1,32}$/;

export const estIdentifiantValide = (valeur: unknown): valeur is string =>
  typeof valeur === "string" && FORMAT_IDENTIFIANT.test(valeur);
