const formatCompact = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 });

export const formaterNombre = (valeur: number): string => formatCompact.format(valeur);

export type Formes = Readonly<{ un: string; plusieurs: string }>;

export const accorder = (valeur: number, formes: Formes): string =>
  `${formaterNombre(valeur)} ${valeur > 1 ? formes.plusieurs : formes.un}`;
