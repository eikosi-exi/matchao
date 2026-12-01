import { Link, NavLink } from "react-router";
import { useBibliotheque } from "../../bibliotheque/ui/useBibliotheque";
import { useCreerEtOuvrirPlaylist } from "../../bibliotheque/ui/useCreerEtOuvrirPlaylist";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { textes } from "../../commun/textes";
import { BoutonIcone } from "../../commun/ui/BoutonIcone";
import { Icone, type NomIcone } from "../../commun/ui/Icone";
import { cheminAccueil, cheminBibliotheque, cheminPlaylist, cheminRecherche } from "../../routes";
import "./navigation.css";

type Destination = Readonly<{ chemin: string; libelle: string; icone: NomIcone; estRacine: boolean }>;

const DESTINATIONS: readonly Destination[] = Object.freeze([
  { chemin: cheminAccueil(), libelle: textes.navigation.accueil, icone: "accueil", estRacine: true },
  { chemin: cheminRecherche(), libelle: textes.navigation.recherche, icone: "recherche", estRacine: false },
  { chemin: cheminBibliotheque(), libelle: textes.navigation.bibliotheque, icone: "bibliotheque", estRacine: false },
]);

export const NavigationPrincipale = () => {
  const { playlists, creerPlaylist } = useBibliotheque(useConteneur());
  const creerEtOuvrir = useCreerEtOuvrirPlaylist(() => creerPlaylist());

  return (
    <nav className="navigation-principale" aria-label={textes.application.navigationPrincipale}>
      <Link className="navigation-principale__logo" to={cheminAccueil()} aria-label={textes.application.accueilLogo} viewTransition>
        <img src="./favicon.svg" alt="" width={36} height={36} />
        <span className="texte-titre">{textes.application.nom}</span>
      </Link>
      <ul className="navigation-principale__destinations">
        {DESTINATIONS.map((destination) => (
          <li key={destination.chemin}>
            <NavLink className="navigation-principale__lien" to={destination.chemin} end={destination.estRacine} viewTransition>
              <Icone nom={destination.icone} />
              <span className="texte-legende navigation-principale__libelle">{destination.libelle}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      <section className="navigation-principale__playlists" aria-label={textes.navigation.mesPlaylists}>
        <div className="navigation-principale__playlists-en-tete">
          <span className="texte-etiquette texte-secondaire">{textes.navigation.mesPlaylists}</span>
          <BoutonIcone icone="ajouter" libelle={textes.navigation.creerPlaylist} onClick={creerEtOuvrir} />
        </div>
        {playlists.length === 0 ? (
          <p className="texte-legende texte-secondaire">{textes.navigation.aucunePlaylist}</p>
        ) : (
          <ul>
            {playlists.map((playlist) => (
              <li key={playlist.id}>
                <NavLink className="navigation-principale__playlist texte-corps" to={cheminPlaylist(playlist.id)} viewTransition>
                  {playlist.nom}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </section>
    </nav>
  );
};
