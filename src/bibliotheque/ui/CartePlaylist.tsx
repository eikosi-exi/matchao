import { Link } from "react-router";
import { calculerDureeTotale } from "../../catalogue/domaine/morceau";
import { formaterDureeTotale } from "../../commun/format/duree";
import { accorder } from "../../commun/format/nombre";
import { textes } from "../../commun/textes";
import { Mosaique } from "../../commun/ui/Mosaique";
import { cheminPlaylist } from "../../routes";
import type { Playlist } from "../domaine/playlist";

type CartePlaylistProps = Readonly<{ playlist: Playlist }>;

export const CartePlaylist = ({ playlist }: CartePlaylistProps) => {
  const nombre = playlist.morceaux.length;
  return (
    <li>
      <article className="carte">
        <Link className="carte__lien" to={cheminPlaylist(playlist.id)} viewTransition>
          <span className="carte__visuel">
            <Mosaique images={playlist.morceaux.map((morceau) => morceau.pochetteGrande ?? morceau.pochette)} />
          </span>
          <span className="texte-sous-titre carte__titre">{playlist.nom}</span>
        </Link>
        <p className="texte-donnee texte-secondaire carte__sous-titre">
          {accorder(nombre, textes.collection.nombreMorceaux)}
          {nombre > 0 && ` · ${formaterDureeTotale(calculerDureeTotale(playlist.morceaux))}`}
        </p>
      </article>
    </li>
  );
};
