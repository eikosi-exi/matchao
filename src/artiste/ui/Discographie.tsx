import type { Artiste } from "../../catalogue/domaine/artiste";
import { accorder } from "../../commun/format/nombre";
import { textes } from "../../commun/textes";
import { EtatChargement } from "../../commun/ui/EtatChargement";
import { EtatErreur } from "../../commun/ui/EtatErreur";
import { EtatVide } from "../../commun/ui/EtatVide";
import { Squelette } from "../../commun/ui/Squelette";
import { traduireErreur } from "../../commun/ui/message-erreur";
import type { Discographie as EtatDiscographie } from "./useArtiste";

type DiscographieProps = Readonly<{ artiste: Artiste; discographie: EtatDiscographie }>;

export const Discographie = ({ artiste, discographie }: DiscographieProps) => {
  const { morceaux, estTerminee, erreur, reessayer } = discographie;
  const nombre = estTerminee ? morceaux.length : Math.max(artiste.nombreMorceaux, morceaux.length);
  return (
    <>
      <p className="texte-donnee texte-secondaire discographie__resume">
        {accorder(nombre, textes.artiste.nombreMorceaux)} · {accorder(artiste.abonnes, textes.artiste.nombreAbonnes)}
      </p>
      {morceaux.length === 0 && !estTerminee && <Squelette />}
      {morceaux.length > 0 && !estTerminee && <EtatChargement libelle={textes.artiste.chargementDiscographie(morceaux.length)} />}
      {erreur !== undefined && <EtatErreur message={traduireErreur(erreur)} onReessayer={reessayer} />}
      {estTerminee && erreur === undefined && morceaux.length === 0 && (
        <EtatVide icone="musique" titre={textes.artiste.aucunMorceau} />
      )}
    </>
  );
};
