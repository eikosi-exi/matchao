import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { Icone } from "../../commun/ui/Icone";
import { useEtatLecteur } from "./useLecteur";

type BoutonLectureProps = Readonly<{ taille?: "normale" | "grande"; variante?: "principal" | "discret" }>;

export const BoutonLecture = ({ taille = "normale", variante = "principal" }: BoutonLectureProps) => {
  const { lecteur } = useConteneur();
  const estEnLecture = useEtatLecteur(lecteur, (etat) => etat.estEnLecture);
  const estEnAttente = useEtatLecteur(lecteur, (etat) => etat.estEnAttente);
  const libelle = estEnLecture ? textes.lecteur.pause : textes.lecteur.lecture;
  return (
    <button
      type="button"
      className={`bouton-lecture bouton-lecture--${taille} bouton-lecture--${variante}`}
      onClick={() => lecteur.basculerLecture()}
      aria-label={libelle}
      aria-busy={estEnLecture && estEnAttente}
      title={libelle}
    >
      <Icone nom={estEnLecture ? "pause" : "lecture"} taille={taille === "grande" ? "grande" : "barre"} />
    </button>
  );
};
