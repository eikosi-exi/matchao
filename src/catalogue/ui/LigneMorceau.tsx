import { memo } from "react";
import { Link } from "react-router";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { formaterDuree } from "../../commun/format/duree";
import { textes } from "../../commun/textes";
import { BoutonIcone } from "../../commun/ui/BoutonIcone";
import { Couverture } from "../../commun/ui/Couverture";
import { Icone } from "../../commun/ui/Icone";
import { useInterface } from "../../commun/ui/InterfaceContexte";
import { useEstMorceauActif, useEstMorceauEnLecture } from "../../lecteur/ui/useLecteur";
import { cheminArtiste } from "../../routes";
import type { Morceau } from "../domaine/morceau";

type LigneMorceauProps = Readonly<{
  morceaux: readonly Morceau[];
  indice: number;
  estNumerotee: boolean;
  masquerArtiste: boolean;
  onRetirer: ((morceau: Morceau) => void) | undefined;
}>;

export const LigneMorceau = memo(function LigneMorceau({ morceaux, indice, estNumerotee, masquerArtiste, onRetirer }: LigneMorceauProps) {
  const { lecteur } = useConteneur();
  const { ouvrirAjout } = useInterface();
  const morceau = morceaux[indice];
  const estActif = useEstMorceauActif(lecteur, morceau?.id ?? "");
  const estEnLecture = useEstMorceauEnLecture(lecteur, morceau?.id ?? "");
  if (morceau === undefined) return null;
  const artiste = morceau.artisteNom || textes.artiste.inconnu;

  return (
    <li className={`ligne-morceau${estActif ? " est-actif" : ""}${masquerArtiste ? " ligne-morceau--sans-artiste" : ""}`}>
      <button
        type="button"
        className="ligne-morceau__principal"
        onClick={() => (estActif ? lecteur.basculerLecture() : lecteur.lancer(morceaux, indice))}
      >
        <span className="visuellement-cache">{estEnLecture ? textes.morceau.actionPause : textes.morceau.actionEcouter} </span>
        {estNumerotee && (
          <span className="ligne-morceau__numero texte-donnee" aria-hidden="true">
            {estEnLecture ? <Icone nom="musique" taille="texte" /> : indice + 1}
          </span>
        )}
        <Couverture source={morceau.pochette} />
        <span className="ligne-morceau__textes">
          <span className="texte-corps ligne-morceau__titre">{morceau.titre}</span>
          {!masquerArtiste && <span className="texte-legende texte-secondaire ligne-morceau__artiste-compact">{artiste}</span>}
        </span>
      </button>
      {!masquerArtiste && (
        <Link className="texte-legende texte-secondaire ligne-morceau__artiste" to={cheminArtiste(morceau.artisteId)} viewTransition>
          {artiste}
        </Link>
      )}
      <span className="texte-donnee texte-secondaire ligne-morceau__duree">{formaterDuree(morceau.duree)}</span>
      <BoutonIcone icone="ajouter" libelle={textes.morceau.ajouter(morceau.titre)} onClick={() => ouvrirAjout(morceau)} />
      {onRetirer !== undefined && (
        <BoutonIcone icone="fermer" libelle={textes.morceau.retirer(morceau.titre)} onClick={() => onRetirer(morceau)} />
      )}
    </li>
  );
});
