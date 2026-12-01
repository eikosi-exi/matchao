import { useEffect, useId, useRef, type ReactNode } from "react";
import { textes } from "../textes";
import { BoutonIcone } from "./BoutonIcone";
import "./dialogue.css";

export type VarianteDialogue = "feuille" | "centre" | "plein-ecran";

type DialogueProps = Readonly<{
  estOuvert: boolean;
  onFermer: () => void;
  titre: string;
  variante: VarianteDialogue;
  enTete?: ReactNode;
  children: ReactNode;
}>;

export const Dialogue = ({ estOuvert, onFermer, titre, variante, enTete, children }: DialogueProps) => {
  const reference = useRef<HTMLDialogElement>(null);
  const identifiantTitre = useId();

  useEffect(() => {
    const dialogue = reference.current;
    if (dialogue === null) return;
    if (estOuvert && !dialogue.open) dialogue.showModal();
    if (!estOuvert && dialogue.open) dialogue.close();
  }, [estOuvert]);

  return (
    <dialog ref={reference} className={`dialogue dialogue--${variante}`} aria-labelledby={identifiantTitre} onClose={onFermer}>
      {estOuvert && (
        <div className="dialogue__contenu">
          <header className="dialogue__en-tete">
            {enTete}
            <h2 id={identifiantTitre} className="texte-sous-titre dialogue__titre">
              {titre}
            </h2>
            <BoutonIcone icone={variante === "plein-ecran" ? "chevron" : "fermer"} libelle={textes.dialogue.fermer} onClick={onFermer} />
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
};
