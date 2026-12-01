import { useParams } from "react-router";
import { choisirPhotoGrande } from "../../catalogue/domaine/artiste";
import { ActionsCollection } from "../../catalogue/ui/ActionsCollection";
import { EnTeteCollection } from "../../catalogue/ui/EnTeteCollection";
import { ListeMorceaux } from "../../catalogue/ui/ListeMorceaux";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { Couverture } from "../../commun/ui/Couverture";
import { EtatChargement } from "../../commun/ui/EtatChargement";
import { Icone } from "../../commun/ui/Icone";
import { EtatErreur } from "../../commun/ui/EtatErreur";
import { traduireErreur } from "../../commun/ui/message-erreur";
import { IntrouvablePage } from "../../introuvable/ui/IntrouvablePage";
import { Discographie } from "./Discographie";
import { useArtiste } from "./useArtiste";

export const ArtistePage = () => {
  const { id = "" } = useParams();
  const etat = useArtiste(useConteneur().catalogue, id);

  if (etat.statut === "introuvable") return <IntrouvablePage message={textes.artiste.introuvable} />;
  if (etat.statut === "chargement") {
    return (
      <div className="page">
        <EtatChargement />
      </div>
    );
  }
  if (etat.statut === "erreur") {
    return (
      <div className="page">
        <EtatErreur message={traduireErreur(etat.erreur)} onReessayer={etat.reessayer} />
      </div>
    );
  }

  const { artiste, discographie } = etat;
  return (
    <div className="page">
      <EnTeteCollection
        visuel={<Couverture source={choisirPhotoGrande(artiste)} taille="remplie" texteAlternatif={textes.artiste.photo(artiste.nom)} />}
        etiquette={
          <>
            {artiste.estVerifie && <Icone nom="verifie" taille="texte" />}
            {artiste.estVerifie ? textes.artiste.etiquetteVerifie : textes.artiste.etiquette}
          </>
        }
        titre={<h1 className="texte-display">{artiste.nom}</h1>}
      />
      <ActionsCollection morceaux={discographie.morceaux} />
      <Discographie artiste={artiste} discographie={discographie} />
      {discographie.morceaux.length > 0 && <ListeMorceaux morceaux={discographie.morceaux} estNumerotee masquerArtiste />}
    </div>
  );
};
