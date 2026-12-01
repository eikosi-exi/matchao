import type { ReactNode } from "react";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { Icone } from "../../commun/ui/Icone";
import type { Morceau } from "../domaine/morceau";

type ActionsCollectionProps = Readonly<{ morceaux: readonly Morceau[]; children?: ReactNode }>;

export const ActionsCollection = ({ morceaux, children }: ActionsCollectionProps) => {
  const { lecteur } = useConteneur();
  const estVide = morceaux.length === 0;
  return (
    <div className="actions-collection">
      <button
        type="button"
        className="bouton bouton--principal texte-bouton"
        disabled={estVide}
        onClick={() => lecteur.lancer(morceaux, 0, { aleatoire: false })}
      >
        <Icone nom="lecture" />
        {textes.collection.toutEcouter}
      </button>
      <button
        type="button"
        className="bouton bouton--secondaire texte-bouton"
        disabled={estVide}
        onClick={() => lecteur.lancer(morceaux, 0, { aleatoire: true })}
      >
        <Icone nom="aleatoire" />
        {textes.collection.aleatoire}
      </button>
      {children}
    </div>
  );
};
