import type { Morceau } from "../../catalogue/domaine/morceau";
import { textes } from "../../commun/textes";
import { Couverture } from "../../commun/ui/Couverture";
import { Dialogue } from "../../commun/ui/Dialogue";
import { ContenuAjoutPlaylist } from "./ContenuAjoutPlaylist";
import "./bibliotheque.css";

type FeuilleAjoutPlaylistProps = Readonly<{ morceau: Morceau | undefined; onFermer: () => void }>;

export const FeuilleAjoutPlaylist = ({ morceau, onFermer }: FeuilleAjoutPlaylistProps) => (
  <Dialogue
    estOuvert={morceau !== undefined}
    onFermer={onFermer}
    titre={textes.ajout.titre}
    variante="feuille"
    enTete={morceau !== undefined && <Couverture source={morceau.pochette} />}
  >
    {morceau !== undefined && (
      <>
        <p className="texte-legende texte-secondaire ajout-playlist__morceau">
          {morceau.titre} · {morceau.artisteNom || textes.artiste.inconnu}
        </p>
        <ContenuAjoutPlaylist morceau={morceau} onTermine={onFermer} />
      </>
    )}
  </Dialogue>
);
