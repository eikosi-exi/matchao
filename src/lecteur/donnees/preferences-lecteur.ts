import type { Stockage } from "../../commun/stockage/stockage";

export const VOLUME_PAR_DEFAUT = 0.8;
export const CLE_VOLUME = "matchao.volume";

export interface PreferencesLecteur {
  lireVolume(): number;
  enregistrerVolume(volume: number): void;
}

export const borner = (valeur: number, minimum: number, maximum: number): number =>
  Math.min(Math.max(valeur, minimum), maximum);

export class PreferencesLecteurLocales implements PreferencesLecteur {
  constructor(private readonly stockage: Stockage) {}

  lireVolume(): number {
    const texte = this.stockage.getItem(CLE_VOLUME);
    const volume = Number(texte);
    return texte !== null && Number.isFinite(volume) && volume >= 0 && volume <= 1 ? volume : VOLUME_PAR_DEFAUT;
  }

  enregistrerVolume(volume: number): void {
    try {
      this.stockage.setItem(CLE_VOLUME, String(borner(volume, 0, 1)));
    } catch (erreur) {
      if (!(erreur instanceof DOMException)) throw erreur;
    }
  }
}
