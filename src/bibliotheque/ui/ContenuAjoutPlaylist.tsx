import { useId, useState } from "react";
import type { Morceau } from "../../catalogue/domaine/morceau";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { accorder } from "../../commun/format/nombre";
import { textes } from "../../commun/textes";
import { Icone } from "../../commun/ui/Icone";
import { Mosaique } from "../../commun/ui/Mosaique";
import { LONGUEUR_MAXIMALE_NOM } from "../domaine/playlist";
import { useAjoutPlaylist } from "./useAjoutPlaylist";

type ContenuAjoutProps = Readonly<{ morceau: Morceau; onTermine: () => void }>;

export const ContenuAjoutPlaylist = ({ morceau, onTermine }: ContenuAjoutProps) => {
  const { choix, ajouter, creerEtAjouter } = useAjoutPlaylist(useConteneur(), morceau);
  const [nom, setNom] = useState("");
  const identifiant = useId();

  return (
    <>
      <form
        className="ajout-playlist__creation"
        onSubmit={(evenement) => {
          evenement.preventDefault();
          if (creerEtAjouter(nom)) onTermine();
        }}
      >
        <label htmlFor={identifiant} className="texte-legende texte-secondaire">
          {textes.ajout.libelleNouvelle}
        </label>
        <div className="ajout-playlist__ligne">
          <input
            id={identifiant}
            className="champ texte-corps"
            value={nom}
            onChange={(evenement) => setNom(evenement.target.value)}
            maxLength={LONGUEUR_MAXIMALE_NOM}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="bouton bouton--principal texte-bouton">
            <Icone nom="ajouter" />
            {textes.ajout.creer}
          </button>
        </div>
      </form>
      {choix.length === 0 ? (
        <p className="texte-corps texte-secondaire">{textes.ajout.aucunePlaylist}</p>
      ) : (
        <ul className="ajout-playlist__liste">
          {choix.map(({ playlist, contientDeja }) => (
            <li key={playlist.id}>
              <button
                type="button"
                className="ajout-playlist__choix"
                onClick={() => {
                  ajouter(playlist);
                  onTermine();
                }}
              >
                <span className="ajout-playlist__visuel">
                  <Mosaique images={playlist.morceaux.map((element) => element.pochette)} />
                </span>
                <span className="ajout-playlist__textes">
                  <span className="texte-corps">{playlist.nom}</span>
                  <span className="texte-donnee texte-secondaire">{accorder(playlist.morceaux.length, textes.collection.nombreMorceaux)}</span>
                </span>
                {contientDeja && (
                  <span className="texte-legende texte-accent ajout-playlist__present">
                    <Icone nom="coche" taille="texte" />
                    {textes.ajout.contient}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};
