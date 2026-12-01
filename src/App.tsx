import { RouterProvider, createHashRouter, type RouteObject } from "react-router";
import { Squelette } from "./commun/ui/Squelette";
import { Coquille } from "./Coquille";
import { MOTIFS_ROUTES } from "./routes";

const ROUTES: RouteObject[] = [
  {
    path: MOTIFS_ROUTES.accueil,
    Component: Coquille,
    HydrateFallback: Squelette,
    children: [
      { index: true, lazy: async () => ({ Component: (await import("./accueil/ui/AccueilPage")).AccueilPage }) },
      { path: MOTIFS_ROUTES.recherche, lazy: async () => ({ Component: (await import("./recherche/ui/RecherchePage")).RecherchePage }) },
      { path: MOTIFS_ROUTES.artiste, lazy: async () => ({ Component: (await import("./artiste/ui/ArtistePage")).ArtistePage }) },
      { path: MOTIFS_ROUTES.mix, lazy: async () => ({ Component: (await import("./mix/ui/MixPage")).MixPage }) },
      {
        path: MOTIFS_ROUTES.bibliotheque,
        lazy: async () => ({ Component: (await import("./bibliotheque/ui/BibliothequePage")).BibliothequePage }),
      },
      { path: MOTIFS_ROUTES.playlist, lazy: async () => ({ Component: (await import("./bibliotheque/ui/PlaylistPage")).PlaylistPage }) },
      { path: "*", lazy: async () => ({ Component: (await import("./introuvable/ui/IntrouvablePage")).IntrouvablePage }) },
    ],
  },
];

export const creerRouteur = () => createHashRouter(ROUTES);

type AppProps = Readonly<{ routeur: ReturnType<typeof creerRouteur> }>;

export const App = ({ routeur }: AppProps) => <RouterProvider router={routeur} />;
