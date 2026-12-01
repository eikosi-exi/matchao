export type Artiste = Readonly<{
  id: string;
  nom: string;
  pseudo: string;
  photo: string | undefined;
  photoGrande: string | undefined;
  nombreMorceaux: number;
  abonnes: number;
  estVerifie: boolean;
}>;

export const choisirPhotoGrande = (artiste: Artiste): string | undefined => artiste.photoGrande ?? artiste.photo;

export const aDesMorceaux = (artiste: Artiste): boolean => artiste.nombreMorceaux > 0;
