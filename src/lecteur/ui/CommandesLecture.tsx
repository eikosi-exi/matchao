import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { BoutonIcone } from "../../commun/ui/BoutonIcone";
import { BoutonLecture } from "./BoutonLecture";
import { useEtatLecteur } from "./useLecteur";

type CommandesLectureProps = Readonly<{ taille?: "normale" | "grande" }>;

export const CommandesLecture = ({ taille = "normale" }: CommandesLectureProps) => {
  const { lecteur } = useConteneur();
  const estAleatoire = useEtatLecteur(lecteur, (etat) => etat.file.aleatoire);
  const repetition = useEtatLecteur(lecteur, (etat) => etat.file.repetition);
  return (
    <div className={`commandes commandes--${taille}`}>
      <BoutonIcone
        icone="aleatoire"
        libelle={textes.lecteur.aleatoire}
        onClick={() => lecteur.basculerAleatoire()}
        estActif={estAleatoire}
        estPresse={estAleatoire}
      />
      <BoutonIcone icone="precedent" libelle={textes.lecteur.precedent} onClick={() => lecteur.precedent()} />
      <BoutonLecture taille={taille} />
      <BoutonIcone icone="suivant" libelle={textes.lecteur.suivant} onClick={() => lecteur.suivant()} />
      <span className={`commandes__repetition commandes__repetition--${repetition}`}>
        <BoutonIcone
          icone="repetition"
          libelle={textes.lecteur.repetition[repetition]}
          onClick={() => lecteur.changerRepetition()}
          estActif={repetition !== "aucune"}
        />
      </span>
    </div>
  );
};
