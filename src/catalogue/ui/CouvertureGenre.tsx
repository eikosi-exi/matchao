import { textes } from "../../commun/textes";
import type { SlugGenre } from "../domaine/genre";

type CouvertureGenreProps = Readonly<{ slug: SlugGenre; estGrande?: boolean }>;

export const CouvertureGenre = ({ slug, estGrande = false }: CouvertureGenreProps) => (
  <span className={`couverture-genre couverture-genre--${slug}${estGrande ? " couverture-genre--grande" : ""}`} aria-hidden="true">
    <span className="couverture-genre__barres">
      <span />
      <span />
      <span />
      <span />
    </span>
    <span className="texte-etiquette">{textes.genres.etiquette}</span>
    <span className="texte-titre couverture-genre__nom">{textes.genres.nom(slug)}</span>
  </span>
);
