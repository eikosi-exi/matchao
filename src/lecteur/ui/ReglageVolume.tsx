import { useState } from "react";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { BoutonIcone } from "../../commun/ui/BoutonIcone";
import { VOLUME_PAR_DEFAUT } from "../donnees/preferences-lecteur";
import { useEtatLecteur } from "./useLecteur";

const PAS_VOLUME = 0.01;

export const ReglageVolume = () => {
  const { lecteur } = useConteneur();
  const volume = useEtatLecteur(lecteur, (etat) => etat.volume);
  const [volumeAvantCoupure, setVolumeAvantCoupure] = useState(VOLUME_PAR_DEFAUT);
  const estCoupe = volume === 0;

  const basculerSon = () => {
    if (estCoupe) {
      lecteur.reglerVolume(volumeAvantCoupure);
      return;
    }
    setVolumeAvantCoupure(volume);
    lecteur.reglerVolume(0);
  };

  return (
    <div className="volume">
      <BoutonIcone
        icone={estCoupe ? "sonCoupe" : "volume"}
        libelle={estCoupe ? textes.lecteur.retablirSon : textes.lecteur.couperSon}
        onClick={basculerSon}
      />
      <input
        type="range"
        className="curseur"
        min={0}
        max={1}
        step={PAS_VOLUME}
        value={volume}
        onChange={(evenement) => lecteur.reglerVolume(Number(evenement.target.value))}
        aria-label={textes.lecteur.volume}
      />
    </div>
  );
};
