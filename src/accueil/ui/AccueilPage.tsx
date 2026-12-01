import { GENRES } from "../../catalogue/domaine/genre";
import { CarteGenre } from "../../catalogue/ui/CarteGenre";
import { CarteMorceau } from "../../catalogue/ui/CarteMorceau";
import { ListeMorceaux } from "../../catalogue/ui/ListeMorceaux";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { Etagere } from "../../commun/ui/Etagere";
import { EtatErreur } from "../../commun/ui/EtatErreur";
import { Section } from "../../commun/ui/Section";
import { Squelette } from "../../commun/ui/Squelette";
import { traduireErreur } from "../../commun/ui/message-erreur";
import { NOMBRE_RECENTS_ACCUEIL, useAccueil } from "./useAccueil";

export const AccueilPage = () => {
  const { moment, historique, tendances, reessayer } = useAccueil(useConteneur());
  const recents = historique.slice(0, NOMBRE_RECENTS_ACCUEIL);

  return (
    <div className="page">
      <header className="page__en-tete">
        <h1 className="texte-display">{textes.accueil.salutation(moment)}</h1>
        <p className="texte-corps texte-secondaire">{textes.accueil.accroche}</p>
      </header>

      {recents.length > 0 && (
        <Section titre={textes.accueil.recents}>
          <Etagere>
            {recents.map((morceau, indice) => (
              <CarteMorceau key={morceau.id} morceaux={recents} indice={indice} />
            ))}
          </Etagere>
        </Section>
      )}

      <Section titre={textes.accueil.mixes}>
        <Etagere>
          {GENRES.map((genre) => (
            <CarteGenre key={genre.slug} genre={genre} />
          ))}
        </Etagere>
      </Section>

      <Section titre={textes.accueil.tendances}>
        {tendances.statut === "chargement" && <Squelette />}
        {tendances.statut === "erreur" && <EtatErreur message={traduireErreur(tendances.erreur)} onReessayer={reessayer} />}
        {tendances.statut === "succes" && <ListeMorceaux morceaux={tendances.donnees} estNumerotee />}
      </Section>
    </div>
  );
};
