import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { ActionsCollection } from "../../catalogue/ui/ActionsCollection";
import { EnTeteCollection } from "../../catalogue/ui/EnTeteCollection";
import { ListeMorceaux } from "../../catalogue/ui/ListeMorceaux";
import { useConteneur } from "../../commun/di/ConteneurContexte";
import { formaterDureeTotale } from "../../commun/format/duree";
import { accorder } from "../../commun/format/nombre";
import { textes } from "../../commun/textes";
import { BoutonIcone } from "../../commun/ui/BoutonIcone";
import { DialogueConfirmation } from "../../commun/ui/DialogueConfirmation";
import { EtatVide } from "../../commun/ui/EtatVide";
import { Mosaique } from "../../commun/ui/Mosaique";
import { IntrouvablePage } from "../../introuvable/ui/IntrouvablePage";
import { PARAMETRE_RENOMMER, cheminBibliotheque, cheminRecherche } from "../../routes";
import { FormulaireRenommage } from "./FormulaireRenommage";
import { usePlaylist } from "./usePlaylist";
import "./bibliotheque.css";

export const PlaylistPage = () => {
  const { id = "" } = useParams();
  const [parametres, setParametres] = useSearchParams();
  const naviguer = useNavigate();
  const [confirmationOuverte, setConfirmationOuverte] = useState(false);
  const etat = usePlaylist(useConteneur(), id);
  if (etat.statut === "introuvable") return <IntrouvablePage message={textes.playlist.introuvable} />;

  const { playlist, dureeTotale, actions } = etat;
  const estEnRenommage = parametres.has(PARAMETRE_RENOMMER);
  const fermerRenommage = () => setParametres({}, { replace: true });
  const nombre = playlist.morceaux.length;

  return (
    <div className="page">
      <EnTeteCollection
        visuel={<Mosaique images={playlist.morceaux.map((morceau) => morceau.pochetteGrande ?? morceau.pochette)} />}
        etiquette={textes.playlist.etiquette}
        titre={
          estEnRenommage ? (
            <FormulaireRenommage
              nomActuel={playlist.nom}
              onAnnuler={fermerRenommage}
              onValider={(nom) => {
                const estRenommee = actions.renommer(nom);
                if (estRenommee) fermerRenommage();
                return estRenommee;
              }}
            />
          ) : (
            <h1 className="texte-display">{playlist.nom}</h1>
          )
        }
        details={
          <p className="texte-donnee texte-secondaire">
            {accorder(nombre, textes.collection.nombreMorceaux)}
            {dureeTotale > 0 && ` · ${formaterDureeTotale(dureeTotale)}`}
          </p>
        }
      />
      <ActionsCollection morceaux={playlist.morceaux}>
        {!estEnRenommage && (
          <BoutonIcone icone="modifier" libelle={textes.playlist.renommer} onClick={() => setParametres({ [PARAMETRE_RENOMMER]: "1" }, { replace: true })} />
        )}
        <BoutonIcone icone="supprimer" libelle={textes.playlist.supprimer} onClick={() => setConfirmationOuverte(true)} />
      </ActionsCollection>

      {nombre === 0 ? (
        <EtatVide
          icone="musique"
          titre={textes.playlist.vide}
          message={textes.playlist.videConseil}
          action={
            <Link className="bouton bouton--secondaire texte-bouton" to={cheminRecherche()} viewTransition>
              {textes.playlist.rechercher}
            </Link>
          }
        />
      ) : (
        <ListeMorceaux morceaux={playlist.morceaux} estNumerotee onRetirer={actions.retirer} />
      )}

      <DialogueConfirmation
        estOuvert={confirmationOuverte}
        titre={textes.playlist.confirmerSuppression(playlist.nom)}
        libelleConfirmation={textes.playlist.supprimer}
        onAnnuler={() => setConfirmationOuverte(false)}
        onConfirmer={() => {
          setConfirmationOuverte(false);
          actions.supprimer();
          void naviguer(cheminBibliotheque(), { replace: true, viewTransition: true });
        }}
      />
    </div>
  );
};
