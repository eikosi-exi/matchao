import { useState } from "react";
import { Icone } from "./Icone";

export type TailleCouverture = "petite" | "remplie";

const DIMENSIONS = Object.freeze({ petite: 48, remplie: 480 } satisfies Record<TailleCouverture, number>);

type CouvertureProps = Readonly<{
  source: string | undefined;
  taille?: TailleCouverture;
  texteAlternatif?: string;
}>;

export const Couverture = ({ source, taille = "petite", texteAlternatif = "" }: CouvertureProps) => {
  const [sourceEnEchec, setSourceEnEchec] = useState<string>();
  const classe = `couverture couverture--${taille}`;
  if (source === undefined || sourceEnEchec === source) {
    return (
      <span className={`${classe} couverture--vide`} role={texteAlternatif === "" ? undefined : "img"} aria-label={texteAlternatif || undefined}>
        <Icone nom="musique" taille={taille === "petite" ? "texte" : "grande"} />
      </span>
    );
  }
  return (
    <img
      className={classe}
      src={source}
      alt={texteAlternatif}
      width={DIMENSIONS[taille]}
      height={DIMENSIONS[taille]}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setSourceEnEchec(source)}
    />
  );
};
