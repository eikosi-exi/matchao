import { useEffect, useId, useRef, useState } from "react";
import { textes } from "../../commun/textes";
import { LONGUEUR_MAXIMALE_NOM } from "../domaine/playlist";

type FormulaireRenommageProps = Readonly<{
  nomActuel: string;
  onValider: (nom: string) => boolean;
  onAnnuler: () => void;
}>;

export const FormulaireRenommage = ({ nomActuel, onValider, onAnnuler }: FormulaireRenommageProps) => {
  const [nom, setNom] = useState(nomActuel);
  const identifiant = useId();
  const champ = useRef<HTMLInputElement>(null);

  useEffect(() => {
    champ.current?.select();
  }, []);

  return (
    <form
      className="formulaire-renommage"
      onSubmit={(evenement) => {
        evenement.preventDefault();
        onValider(nom);
      }}
    >
      <label htmlFor={identifiant} className="texte-legende texte-secondaire">
        {textes.playlist.libelleNom}
      </label>
      <input
        ref={champ}
        id={identifiant}
        className="champ texte-titre"
        value={nom}
        onChange={(evenement) => setNom(evenement.target.value)}
        onKeyDown={(evenement) => {
          if (evenement.key === "Escape") onAnnuler();
        }}
        maxLength={LONGUEUR_MAXIMALE_NOM}
        autoComplete="off"
        spellCheck={false}
      />
      <div className="formulaire-renommage__actions">
        <button type="submit" className="bouton bouton--principal texte-bouton">
          {textes.playlist.enregistrer}
        </button>
        <button type="button" className="bouton bouton--secondaire texte-bouton" onClick={onAnnuler}>
          {textes.playlist.annuler}
        </button>
      </div>
    </form>
  );
};
