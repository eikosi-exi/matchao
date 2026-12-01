import { useId, useState } from "react";
import { textes } from "../../commun/textes";
import { DialogueConfirmation } from "../../commun/ui/DialogueConfirmation";
import { Icone } from "../../commun/ui/Icone";

type SectionConfidentialiteProps = Readonly<{
  aUnHistorique: boolean;
  onEffacerHistorique: () => void;
  onToutEffacer: () => void;
}>;

export const SectionConfidentialite = ({ aUnHistorique, onEffacerHistorique, onToutEffacer }: SectionConfidentialiteProps) => {
  const [confirmationOuverte, setConfirmationOuverte] = useState(false);
  const identifiant = useId();
  return (
    <section className="confidentialite" aria-labelledby={identifiant}>
      <h2 id={identifiant} className="texte-titre confidentialite__titre">
        <Icone nom="bouclier" />
        {textes.bibliotheque.confidentialite}
      </h2>
      <ul className="confidentialite__liste texte-corps texte-secondaire">
        {textes.bibliotheque.engagements.map((engagement) => (
          <li key={engagement}>{engagement}</li>
        ))}
      </ul>
      <div className="confidentialite__actions">
        <button type="button" className="bouton bouton--secondaire texte-bouton" disabled={!aUnHistorique} onClick={onEffacerHistorique}>
          {textes.bibliotheque.effacerHistorique}
        </button>
        <button type="button" className="bouton bouton--danger texte-bouton" onClick={() => setConfirmationOuverte(true)}>
          {textes.bibliotheque.toutEffacer}
        </button>
      </div>
      <DialogueConfirmation
        estOuvert={confirmationOuverte}
        titre={textes.bibliotheque.confirmerToutEffacer}
        libelleConfirmation={textes.bibliotheque.toutEffacer}
        onAnnuler={() => setConfirmationOuverte(false)}
        onConfirmer={() => {
          setConfirmationOuverte(false);
          onToutEffacer();
        }}
      />
    </section>
  );
};
