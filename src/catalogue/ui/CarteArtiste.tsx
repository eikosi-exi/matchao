import { Link } from "react-router";
import { textes } from "../../commun/textes";
import { Couverture } from "../../commun/ui/Couverture";
import { Icone } from "../../commun/ui/Icone";
import { cheminArtiste } from "../../routes";
import { choisirPhotoGrande, type Artiste } from "../domaine/artiste";

type CarteArtisteProps = Readonly<{ artiste: Artiste }>;

export const CarteArtiste = ({ artiste }: CarteArtisteProps) => (
  <li>
    <article className="carte">
      <Link className="carte__lien" to={cheminArtiste(artiste.id)} viewTransition>
        <span className="carte__visuel">
          <Couverture source={choisirPhotoGrande(artiste)} taille="remplie" />
        </span>
        <span className="texte-sous-titre carte__titre">
          {artiste.nom}
          {artiste.estVerifie && <Icone nom="verifie" taille="texte" />}
        </span>
      </Link>
      <p className="texte-legende texte-secondaire carte__sous-titre">{textes.artiste.etiquette}</p>
    </article>
  </li>
);
