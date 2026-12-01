export type MomentJournee = "nuit" | "jour" | "soir";

const HEURE_FIN_NUIT = 5;
const HEURE_DEBUT_SOIR = 18;

export const determinerMomentJournee = (heure: number): MomentJournee => {
  if (heure < HEURE_FIN_NUIT) return "nuit";
  if (heure < HEURE_DEBUT_SOIR) return "jour";
  return "soir";
};
