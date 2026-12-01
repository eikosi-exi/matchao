const SECONDES_PAR_MINUTE = 60;
const SECONDES_PAR_HEURE = 3600;
const MINUTES_PAR_HEURE = 60;

const completer = (valeur: number): string => String(valeur).padStart(2, "0");

export const formaterDuree = (secondes: number): string => {
  if (!Number.isFinite(secondes) || secondes < 0) return "0:00";
  const heures = Math.floor(secondes / SECONDES_PAR_HEURE);
  const minutes = Math.floor((secondes % SECONDES_PAR_HEURE) / SECONDES_PAR_MINUTE);
  const reste = Math.floor(secondes % SECONDES_PAR_MINUTE);
  return heures > 0 ? `${heures}:${completer(minutes)}:${completer(reste)}` : `${minutes}:${completer(reste)}`;
};

export const formaterDureeTotale = (secondes: number): string => {
  const minutes = Math.round(Math.max(secondes, 0) / SECONDES_PAR_MINUTE);
  if (minutes < MINUTES_PAR_HEURE) return `${minutes} min`;
  const heures = Math.floor(minutes / MINUTES_PAR_HEURE);
  const reste = minutes % MINUTES_PAR_HEURE;
  return reste === 0 ? `${heures} h` : `${heures} h ${reste} min`;
};
