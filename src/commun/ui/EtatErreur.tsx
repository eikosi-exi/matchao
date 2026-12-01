import { textes } from "../textes";
import { Icone } from "./Icone";

type EtatErreurProps = Readonly<{ message: string; onReessayer?: () => void }>;

export const EtatErreur = ({ message, onReessayer }: EtatErreurProps) => (
  <div className="etat etat--erreur" role="alert">
    <Icone nom="erreur" />
    <p className="texte-corps">{message}</p>
    {onReessayer !== undefined && (
      <button type="button" className="bouton bouton--secondaire texte-bouton" onClick={onReessayer}>
        {textes.etats.reessayer}
      </button>
    )}
  </div>
);
