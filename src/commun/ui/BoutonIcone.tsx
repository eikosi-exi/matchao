import { Icone, type NomIcone } from "./Icone";

type BoutonIconeProps = Readonly<{
  icone: NomIcone;
  libelle: string;
  onClick: () => void;
  estActif?: boolean;
  estPresse?: boolean;
  variante?: "discret" | "principal";
}>;

export const BoutonIcone = ({ icone, libelle, onClick, estActif = false, estPresse, variante = "discret" }: BoutonIconeProps) => (
  <button
    type="button"
    className={`bouton-icone bouton-icone--${variante}${estActif ? " est-actif" : ""}`}
    onClick={onClick}
    aria-label={libelle}
    aria-pressed={estPresse}
    title={libelle}
  >
    <Icone nom={icone} />
  </button>
);
