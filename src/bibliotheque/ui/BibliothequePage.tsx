import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { EtatVide } from "../../commun/ui/EtatVide";
import { Grille } from "../../commun/ui/Grille";
import { Icone } from "../../commun/ui/Icone";
import { CartePlaylist } from "./CartePlaylist";
import { SectionConfidentialite } from "./SectionConfidentialite";
import { useBibliotheque } from "./useBibliotheque";
import { useCreerEtOuvrirPlaylist } from "./useCreerEtOuvrirPlaylist";
import "./bibliotheque.css";

export const BibliothequePage = () => {
  const { playlists, aUnHistorique, creerPlaylist, effacerHistorique, toutEffacer } = useBibliotheque(useConteneur());
  const creerEtOuvrir = useCreerEtOuvrirPlaylist(() => creerPlaylist());

  return (
    <div className="page">
      <header className="page__en-tete page__en-tete--ligne">
        <h1 className="texte-display">{textes.bibliotheque.titre}</h1>
        <button type="button" className="bouton bouton--principal texte-bouton" onClick={creerEtOuvrir}>
          <Icone nom="ajouter" />
          {textes.bibliotheque.nouvellePlaylist}
        </button>
      </header>

      {playlists.length === 0 ? (
        <EtatVide icone="bibliotheque" titre={textes.bibliotheque.vide} message={textes.bibliotheque.videConseil} />
      ) : (
        <Grille>
          {playlists.map((playlist) => (
            <CartePlaylist key={playlist.id} playlist={playlist} />
          ))}
        </Grille>
      )}

      <SectionConfidentialite aUnHistorique={aUnHistorique} onEffacerHistorique={effacerHistorique} onToutEffacer={toutEffacer} />
    </div>
  );
};
