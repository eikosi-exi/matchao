import type { Morceau } from "../domaine/morceau";
import { LigneMorceau } from "./LigneMorceau";
import "./catalogue.css";

type ListeMorceauxProps = Readonly<{
  morceaux: readonly Morceau[];
  estNumerotee?: boolean;
  masquerArtiste?: boolean;
  onRetirer?: (morceau: Morceau) => void;
}>;

export const ListeMorceaux = ({ morceaux, estNumerotee = false, masquerArtiste = false, onRetirer }: ListeMorceauxProps) => (
  <ol className="liste-morceaux">
    {morceaux.map((morceau, indice) => (
      <LigneMorceau
        key={morceau.id}
        morceaux={morceaux}
        indice={indice}
        estNumerotee={estNumerotee}
        masquerArtiste={masquerArtiste}
        onRetirer={onRetirer}
      />
    ))}
  </ol>
);
