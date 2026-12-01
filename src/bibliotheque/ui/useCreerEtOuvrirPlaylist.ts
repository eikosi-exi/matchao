import { useNavigate } from "react-router";
import { cheminPlaylist } from "../../routes";

export const useCreerEtOuvrirPlaylist = (creerPlaylist: () => { id: string } | undefined): (() => void) => {
  const naviguer = useNavigate();
  return () => {
    const playlist = creerPlaylist();
    if (playlist !== undefined) void naviguer(cheminPlaylist(playlist.id, true), { viewTransition: true });
  };
};
