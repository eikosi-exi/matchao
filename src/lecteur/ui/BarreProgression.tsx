import { useState } from "react";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { formaterDuree } from "../../commun/format/duree";
import { textes } from "../../commun/textes";
import { useEtatLecteur } from "./useLecteur";

const PAS_POSITION = 0.1;

export const BarreProgression = () => {
  const { lecteur } = useConteneur();
  const position = useEtatLecteur(lecteur, (etat) => etat.position);
  const duree = useEtatLecteur(lecteur, (etat) => etat.duree);
  const [positionGlissee, setPositionGlissee] = useState<number>();
  const affichee = Math.min(positionGlissee ?? position, duree);

  const valider = () => {
    if (positionGlissee !== undefined) lecteur.positionner(positionGlissee);
    setPositionGlissee(undefined);
  };

  return (
    <div className="progression">
      <span className="texte-donnee texte-secondaire progression__temps">{formaterDuree(affichee)}</span>
      <input
        type="range"
        className="curseur"
        min={0}
        max={duree || 1}
        step={PAS_POSITION}
        value={affichee}
        onChange={(evenement) => setPositionGlissee(Number(evenement.target.value))}
        onPointerUp={valider}
        onKeyUp={valider}
        onBlur={valider}
        aria-label={textes.lecteur.position}
        aria-valuetext={textes.lecteur.positionValeur(formaterDuree(affichee), formaterDuree(duree))}
      />
      <span className="texte-donnee texte-secondaire progression__temps">{formaterDuree(duree)}</span>
    </div>
  );
};
