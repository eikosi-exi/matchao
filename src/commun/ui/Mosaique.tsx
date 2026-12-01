import { Couverture } from "./Couverture";

const TAILLE_MOSAIQUE = 4;

type MosaiqueProps = Readonly<{ images: readonly (string | undefined)[] }>;

export const Mosaique = ({ images }: MosaiqueProps) => {
  const tuiles = images.filter((image): image is string => image !== undefined).slice(0, TAILLE_MOSAIQUE);
  if (tuiles.length < TAILLE_MOSAIQUE) return <Couverture source={tuiles[0]} taille="remplie" />;
  return (
    <span className="mosaique">
      {tuiles.map((source) => (
        <Couverture key={source} source={source} taille="remplie" />
      ))}
    </span>
  );
};
