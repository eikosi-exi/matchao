import { textes } from "../textes";
import { Dialogue } from "./Dialogue";

type DialogueConfirmationProps = Readonly<{
  estOuvert: boolean;
  titre: string;
  libelleConfirmation: string;
  onConfirmer: () => void;
  onAnnuler: () => void;
}>;

export const DialogueConfirmation = ({ estOuvert, titre, libelleConfirmation, onConfirmer, onAnnuler }: DialogueConfirmationProps) => (
  <Dialogue estOuvert={estOuvert} onFermer={onAnnuler} titre={titre} variante="centre">
    <div className="dialogue__actions">
      <button type="button" className="bouton bouton--secondaire texte-bouton" onClick={onAnnuler}>
        {textes.dialogue.annuler}
      </button>
      <button type="button" className="bouton bouton--danger texte-bouton" onClick={onConfirmer}>
        {libelleConfirmation}
      </button>
    </div>
  </Dialogue>
);
