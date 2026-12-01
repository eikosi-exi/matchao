import { Link } from "react-router";
import { textes } from "../../commun/textes";
import { Icone } from "../../commun/ui/Icone";
import { cheminAccueil } from "../../routes";

type IntrouvablePageProps = Readonly<{ message?: string }>;

export const IntrouvablePage = ({ message = textes.introuvable.message }: IntrouvablePageProps) => (
  <div className="page">
    <div className="etat etat--vide">
      <Icone nom="erreur" taille="grande" />
      <h1 className="texte-titre">{textes.introuvable.titre}</h1>
      <p className="texte-corps texte-secondaire">{message}</p>
      <Link className="bouton bouton--principal texte-bouton" to={cheminAccueil()} viewTransition>
        {textes.introuvable.retour}
      </Link>
    </div>
  </div>
);
