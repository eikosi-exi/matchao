import { Link } from "react-router";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { Couverture } from "../../commun/ui/Couverture";
import { Icone } from "../../commun/ui/Icone";
import { cheminArtiste } from "../../routes";
import { choisirPochetteGrande, type Morceau } from "../domaine/morceau";

type CarteMorceauProps = Readonly<{ morceaux: readonly Morceau[]; indice: number }>;

export const CarteMorceau = ({ morceaux, indice }: CarteMorceauProps) => {
  const { lecteur } = useConteneur();
  const morceau = morceaux[indice];
  if (morceau === undefined) return null;
  const artiste = morceau.artisteNom || textes.artiste.inconnu;
  return (
    <li>
      <article className="carte">
        <button
          type="button"
          className="carte__visuel"
          onClick={() => lecteur.lancer(morceaux, indice)}
          aria-label={textes.morceau.ecouter(morceau.titre, artiste)}
        >
          <Couverture source={choisirPochetteGrande(morceau)} taille="remplie" />
          <span className="carte__lecture" aria-hidden="true">
            <Icone nom="lecture" />
          </span>
        </button>
        <p className="texte-sous-titre carte__titre">{morceau.titre}</p>
        <Link className="texte-legende texte-secondaire carte__sous-titre" to={cheminArtiste(morceau.artisteId)} viewTransition>
          {artiste}
        </Link>
      </article>
    </li>
  );
};
