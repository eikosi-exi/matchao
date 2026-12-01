import type { ReactNode } from "react";

type EnTeteCollectionProps = Readonly<{
  visuel: ReactNode;
  etiquette: ReactNode;
  titre: ReactNode;
  details?: ReactNode;
}>;

export const EnTeteCollection = ({ visuel, etiquette, titre, details }: EnTeteCollectionProps) => (
  <header className="en-tete-collection">
    <div className="en-tete-collection__visuel">{visuel}</div>
    <div className="en-tete-collection__textes">
      <p className="texte-etiquette texte-accent en-tete-collection__etiquette">{etiquette}</p>
      {titre}
      {details}
    </div>
  </header>
);
