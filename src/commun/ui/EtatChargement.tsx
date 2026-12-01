import { textes } from "../textes";

type EtatChargementProps = Readonly<{ libelle?: string }>;

export const EtatChargement = ({ libelle = textes.etats.chargement }: EtatChargementProps) => (
  <div className="etat" role="status">
    <span className="barre-chargement" aria-hidden="true" />
    <p className="texte-legende texte-secondaire">{libelle}</p>
  </div>
);
