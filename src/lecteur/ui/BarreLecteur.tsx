import { Link } from "react-router";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { BoutonIcone } from "../../commun/ui/BoutonIcone";
import { Couverture } from "../../commun/ui/Couverture";
import { useInterface } from "../../commun/ui/InterfaceContexte";
import { cheminArtiste } from "../../routes";
import { BarreProgression } from "./BarreProgression";
import { BoutonLecture } from "./BoutonLecture";
import { CommandesLecture } from "./CommandesLecture";
import { ReglageVolume } from "./ReglageVolume";
import { ProgressionCompacte } from "./ProgressionCompacte";
import { useMorceauCourant } from "./useLecteur";
import "./lecteur.css";

export const BarreLecteur = () => {
  const { lecteur } = useConteneur();
  const { ouvrirAjout, ouvrirLecteur } = useInterface();
  const morceau = useMorceauCourant(lecteur);
  if (morceau === undefined) return null;

  return (
    <section className="barre-lecteur" aria-label={textes.lecteur.region}>
      <ProgressionCompacte />
      <div className="barre-lecteur__morceau">
        <button type="button" className="barre-lecteur__ouvrir" onClick={ouvrirLecteur}>
          <span className="visuellement-cache">{textes.lecteur.ouvrir} : </span>
          <Couverture source={morceau.pochette} />
          <span className="barre-lecteur__textes">
            <span className="texte-sous-titre barre-lecteur__titre">{morceau.titre}</span>
            <span className="texte-legende texte-secondaire barre-lecteur__artiste-compact">{morceau.artisteNom}</span>
          </span>
        </button>
        <Link className="texte-legende texte-secondaire barre-lecteur__artiste" to={cheminArtiste(morceau.artisteId)} viewTransition>
          {morceau.artisteNom || textes.artiste.inconnu}
        </Link>
      </div>
      <div className="barre-lecteur__centre">
        <CommandesLecture />
        <BarreProgression />
      </div>
      <div className="barre-lecteur__compact">
        <BoutonLecture variante="discret" />
      </div>
      <div className="barre-lecteur__droite">
        <BoutonIcone icone="ajouterListe" libelle={textes.morceau.ajouter(morceau.titre)} onClick={() => ouvrirAjout(morceau)} />
        <ReglageVolume />
      </div>
    </section>
  );
};
