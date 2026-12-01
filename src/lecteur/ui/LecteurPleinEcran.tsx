import { useEffect } from "react";
import { Link } from "react-router";
import { choisirPochetteGrande } from "../../catalogue/domaine/morceau";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { BoutonIcone } from "../../commun/ui/BoutonIcone";
import { Couverture } from "../../commun/ui/Couverture";
import { Dialogue } from "../../commun/ui/Dialogue";
import { useInterface } from "../../commun/ui/InterfaceContexte";
import { cheminArtiste } from "../../routes";
import { BarreProgression } from "./BarreProgression";
import { CommandesLecture } from "./CommandesLecture";
import { ReglageVolume } from "./ReglageVolume";
import { useMorceauCourant } from "./useLecteur";

type LecteurPleinEcranProps = Readonly<{ estOuvert: boolean; onFermer: () => void }>;

export const LecteurPleinEcran = ({ estOuvert, onFermer }: LecteurPleinEcranProps) => {
  const { lecteur } = useConteneur();
  const { ouvrirAjout } = useInterface();
  const morceau = useMorceauCourant(lecteur);

  useEffect(() => {
    if (estOuvert && morceau === undefined) onFermer();
  }, [estOuvert, morceau, onFermer]);

  return (
    <Dialogue estOuvert={estOuvert && morceau !== undefined} onFermer={onFermer} titre={textes.lecteur.enCours} variante="plein-ecran">
      {morceau !== undefined && (
        <div className="lecteur-plein-ecran">
          <div className="lecteur-plein-ecran__pochette">
            <Couverture source={choisirPochetteGrande(morceau)} taille="remplie" texteAlternatif={textes.lecteur.pochette(morceau.titre)} />
          </div>
          <div className="lecteur-plein-ecran__infos">
            <div className="lecteur-plein-ecran__textes">
              <p className="texte-titre lecteur-plein-ecran__titre">{morceau.titre}</p>
              <Link className="texte-corps texte-secondaire" to={cheminArtiste(morceau.artisteId)} onClick={onFermer} viewTransition>
                {morceau.artisteNom || textes.artiste.inconnu}
              </Link>
            </div>
            <BoutonIcone icone="ajouterListe" libelle={textes.morceau.ajouter(morceau.titre)} onClick={() => ouvrirAjout(morceau)} />
          </div>
          <BarreProgression />
          <CommandesLecture taille="grande" />
          <div className="lecteur-plein-ecran__volume">
            <ReglageVolume />
          </div>
        </div>
      )}
    </Dialogue>
  );
};
