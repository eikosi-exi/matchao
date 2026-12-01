import type { ReactNode } from "react";
import { Icone, type NomIcone } from "./Icone";

type EtatVideProps = Readonly<{ icone: NomIcone; titre: string; message?: string; action?: ReactNode }>;

export const EtatVide = ({ icone, titre, message, action }: EtatVideProps) => (
  <div className="etat etat--vide">
    <Icone nom={icone} taille="grande" />
    <p className="texte-sous-titre">{titre}</p>
    {message !== undefined && <p className="texte-corps texte-secondaire">{message}</p>}
    {action}
  </div>
);
