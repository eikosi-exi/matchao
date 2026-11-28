import { useEffect } from 'react';
import { AddToPlaylistSheet, Toasts } from './components/AddToPlaylist';
import { Sidebar, TabBar } from './components/Navigation';
import { NowPlaying, PlayerBar } from './components/Player';
import { onSaveError } from './lib/library';
import { useCurrentTrack } from './lib/player';
import { useRoute, type Route } from './lib/router';
import { toast } from './lib/ui';
import { ArtistPage } from './pages/Artist';
import { GenrePage } from './pages/Genre';
import { HomePage } from './pages/Home';
import { LibraryPage } from './pages/Library';
import { NotFoundPage } from './pages/NotFound';
import { PlaylistPage } from './pages/Playlist';
import { SearchPage } from './pages/Search';

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'search':
      return <SearchPage query={route.query} />;
    case 'artist':
      return <ArtistPage key={route.id} id={route.id} />;
    case 'genre':
      return <GenrePage key={route.slug} slug={route.slug} />;
    case 'library':
      return <LibraryPage />;
    case 'playlist':
      return <PlaylistPage key={route.id} id={route.id} edit={route.edit} />;
    default:
      return <NotFoundPage />;
  }
}

export default function App() {
  const route = useRoute();
  const hasTrack = useCurrentTrack() !== null;

  useEffect(() => onSaveError(toast), []);

  return (
    <div className={`app${hasTrack ? ' has-player' : ''}`}>
      <Sidebar route={route} />
      <main className="main" id="main">
        <Page route={route} />
      </main>
      <PlayerBar />
      <TabBar route={route} />
      <NowPlaying />
      <AddToPlaylistSheet />
      <Toasts />
    </div>
  );
}
