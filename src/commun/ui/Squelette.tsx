import { textes } from "../textes";

const LIGNES_PAR_DEFAUT = 8;

type SqueletteProps = Readonly<{ lignes?: number }>;

export const Squelette = ({ lignes = LIGNES_PAR_DEFAUT }: SqueletteProps) => (
  <div className="squelette" aria-busy="true" role="status" aria-label={textes.etats.chargement}>
    {Array.from({ length: lignes }, (_, indice) => (
      <span key={indice} className="squelette__ligne">
        <span className="squelette__bloc squelette__bloc--carre" />
        <span className="squelette__bloc" />
      </span>
    ))}
  </div>
);
