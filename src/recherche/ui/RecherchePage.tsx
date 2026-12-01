import { useSearchParams } from "react-router";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { PARAMETRE_RECHERCHE } from "../../routes";
import { ChampRecherche } from "./ChampRecherche";
import { ResultatsRecherche } from "./ResultatsRecherche";
import { useRecherche } from "./useRecherche";
import { useSaisieRecherche } from "./useSaisieRecherche";

export const RecherchePage = () => {
  const [parametres, setParametres] = useSearchParams();
  const recherche = parametres.get(PARAMETRE_RECHERCHE) ?? "";
  const saisie = useSaisieRecherche(recherche, (nouvelle) =>
    setParametres(nouvelle === "" ? {} : { [PARAMETRE_RECHERCHE]: nouvelle }, { replace: true }),
  );
  const etat = useRecherche(useConteneur().catalogue, recherche);

  return (
    <div className="page">
      <header className="page__en-tete">
        <h1 className="texte-display">{textes.recherche.titre}</h1>
      </header>
      <ChampRecherche saisie={saisie} />
      <ResultatsRecherche etat={etat} />
    </div>
  );
};
