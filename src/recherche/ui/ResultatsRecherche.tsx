import { GENRES } from "../../catalogue/domaine/genre";
import { CarteArtiste } from "../../catalogue/ui/CarteArtiste";
import { CarteGenre } from "../../catalogue/ui/CarteGenre";
import { ListeMorceaux } from "../../catalogue/ui/ListeMorceaux";
import { textes } from "../../commun/textes";
import { Etagere } from "../../commun/ui/Etagere";
import { EtatErreur } from "../../commun/ui/EtatErreur";
import { EtatVide } from "../../commun/ui/EtatVide";
import { Grille } from "../../commun/ui/Grille";
import { Section } from "../../commun/ui/Section";
import { Squelette } from "../../commun/ui/Squelette";
import { traduireErreur } from "../../commun/ui/message-erreur";
import type { EtatRecherche } from "./useRecherche";

type ResultatsRechercheProps = Readonly<{ etat: EtatRecherche }>;

export const ResultatsRecherche = ({ etat }: ResultatsRechercheProps) => {
  switch (etat.statut) {
    case "invitation":
      return (
        <Section titre={textes.recherche.parcourir}>
          <Grille>
            {GENRES.map((genre) => (
              <CarteGenre key={genre.slug} genre={genre} />
            ))}
          </Grille>
        </Section>
      );
    case "chargement":
      return <Squelette />;
    case "erreur":
      return <EtatErreur message={traduireErreur(etat.erreur)} onReessayer={etat.reessayer} />;
    case "vide":
      return <EtatVide icone="recherche" titre={textes.recherche.aucunResultat(etat.recherche)} message={textes.recherche.conseil} />;
    case "succes":
      return (
        <>
          {etat.artistes.length > 0 && (
            <Section titre={textes.recherche.artistes}>
              <Etagere>
                {etat.artistes.map((artiste) => (
                  <CarteArtiste key={artiste.id} artiste={artiste} />
                ))}
              </Etagere>
            </Section>
          )}
          {etat.morceaux.length > 0 && (
            <Section titre={textes.recherche.morceaux}>
              <ListeMorceaux morceaux={etat.morceaux} />
            </Section>
          )}
        </>
      );
  }
};
