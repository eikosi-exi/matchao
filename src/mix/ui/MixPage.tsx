import { useParams } from "react-router";
import { ActionsCollection } from "../../catalogue/ui/ActionsCollection";
import { CouvertureGenre } from "../../catalogue/ui/CouvertureGenre";
import { EnTeteCollection } from "../../catalogue/ui/EnTeteCollection";
import { ListeMorceaux } from "../../catalogue/ui/ListeMorceaux";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { formaterDureeTotale } from "../../commun/format/duree";
import { accorder } from "../../commun/format/nombre";
import { textes } from "../../commun/textes";
import { EtatErreur } from "../../commun/ui/EtatErreur";
import { Squelette } from "../../commun/ui/Squelette";
import { traduireErreur } from "../../commun/ui/message-erreur";
import { IntrouvablePage } from "../../introuvable/ui/IntrouvablePage";
import { useMix } from "./useMix";

const LIGNES_SQUELETTE_MIX = 12;

export const MixPage = () => {
  const { slug = "" } = useParams();
  const etat = useMix(useConteneur().catalogue, slug);
  if (etat.statut === "introuvable") return <IntrouvablePage />;
  const morceaux = etat.statut === "succes" ? etat.morceaux : [];

  return (
    <div className="page">
      <EnTeteCollection
        visuel={<CouvertureGenre slug={etat.genre.slug} estGrande />}
        etiquette={textes.genres.etiquetteGenere}
        titre={<h1 className="texte-display">{textes.genres.titreMix(etat.genre.slug)}</h1>}
        details={
          <>
            <p className="texte-corps texte-secondaire">
              {textes.genres.description(etat.genre.slug)} {textes.genres.renouvellement}
            </p>
            {etat.statut === "succes" && (
              <p className="texte-donnee texte-secondaire">
                {accorder(etat.morceaux.length, textes.collection.nombreMorceaux)} · {formaterDureeTotale(etat.dureeTotale)}
              </p>
            )}
          </>
        }
      />
      <ActionsCollection morceaux={morceaux} />
      {etat.statut === "chargement" && <Squelette lignes={LIGNES_SQUELETTE_MIX} />}
      {etat.statut === "erreur" && <EtatErreur message={traduireErreur(etat.erreur)} onReessayer={etat.reessayer} />}
      {etat.statut === "succes" && <ListeMorceaux morceaux={morceaux} estNumerotee />}
    </div>
  );
};
