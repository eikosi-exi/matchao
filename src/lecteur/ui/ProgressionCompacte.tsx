import { useConteneur } from "../../commun/di/ConteneurContexte";
import { useEtatLecteur } from "./useLecteur";

export const ProgressionCompacte = () => {
  const { lecteur } = useConteneur();
  const ratio = useEtatLecteur(lecteur, (etat) => (etat.duree > 0 ? etat.position / etat.duree : 0));
  return <span className="barre-lecteur__progression" style={{ "--progression": ratio }} aria-hidden="true" />;
};
