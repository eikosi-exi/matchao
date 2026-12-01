export type Morceau = Readonly<{
  id: string;
  titre: string;
  artisteId: string;
  artisteNom: string;
  pochette: string | undefined;
  pochetteGrande: string | undefined;
  duree: number;
  genre: string;
  ecoutes: number;
}>;

export const calculerDureeTotale = (morceaux: readonly Morceau[]): number =>
  morceaux.reduce((total, morceau) => total + morceau.duree, 0);

export const choisirPochetteGrande = (morceau: Morceau): string | undefined => morceau.pochetteGrande ?? morceau.pochette;

export const retirerDoublons = (morceaux: readonly Morceau[]): Morceau[] => {
  const vus = new Set<string>();
  return morceaux.filter((morceau) => {
    if (vus.has(morceau.id)) return false;
    vus.add(morceau.id);
    return true;
  });
};
