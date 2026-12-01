import { Link } from "react-router";
import { textes } from "../../commun/textes";
import { cheminMix } from "../../routes";
import type { Genre } from "../domaine/genre";
import { CouvertureGenre } from "./CouvertureGenre";

type CarteGenreProps = Readonly<{ genre: Genre }>;

export const CarteGenre = ({ genre }: CarteGenreProps) => (
  <li>
    <article className="carte">
      <Link className="carte__lien" to={cheminMix(genre.slug)} viewTransition>
        <span className="carte__visuel">
          <CouvertureGenre slug={genre.slug} />
        </span>
        <span className="texte-sous-titre carte__titre">{textes.genres.titreMix(genre.slug)}</span>
      </Link>
      <p className="texte-legende texte-secondaire carte__sous-titre">{textes.genres.description(genre.slug)}</p>
    </article>
  </li>
);
