import { useId, useRef } from "react";
import { LONGUEUR_MAXIMALE_RECHERCHE } from "../../catalogue/domaine/recherche";
import { textes } from "../../commun/textes";
import { BoutonIcone } from "../../commun/ui/BoutonIcone";
import { Icone } from "../../commun/ui/Icone";
import type { SaisieRecherche } from "./useSaisieRecherche";
import "./recherche.css";

type ChampRechercheProps = Readonly<{ saisie: SaisieRecherche }>;

export const ChampRecherche = ({ saisie }: ChampRechercheProps) => {
  const identifiant = useId();
  const champ = useRef<HTMLInputElement>(null);
  return (
    <form
      className="champ-recherche"
      role="search"
      onSubmit={(evenement) => {
        evenement.preventDefault();
        saisie.valider();
      }}
    >
      <label htmlFor={identifiant} className="texte-legende texte-secondaire">
        {textes.recherche.libelleChamp}
      </label>
      <div className="champ-recherche__zone">
        <Icone nom="recherche" />
        <input
          ref={champ}
          id={identifiant}
          className="champ-recherche__saisie texte-corps"
          type="search"
          inputMode="search"
          enterKeyHint="search"
          value={saisie.saisie}
          onChange={(evenement) => saisie.modifier(evenement.target.value)}
          maxLength={LONGUEUR_MAXIMALE_RECHERCHE}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
        {saisie.saisie !== "" && (
          <BoutonIcone
            icone="fermer"
            libelle={textes.recherche.effacer}
            onClick={() => {
              saisie.modifier("");
              champ.current?.focus();
            }}
          />
        )}
      </div>
    </form>
  );
};
