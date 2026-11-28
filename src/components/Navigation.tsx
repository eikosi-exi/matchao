import { createPlaylist, library } from '../lib/library';
import { navigate, type Route } from '../lib/router';
import { useStore } from '../lib/store';
import { toast } from '../lib/ui';
import { HomeIcon, LibraryIcon, PlusIcon, SearchIcon } from './Icons';
import { Logo } from './Logo';

const LINKS = [
  { href: '#/', label: 'Accueil', icon: HomeIcon, match: ['home', 'genre'] },
  { href: '#/search', label: 'Rechercher', icon: SearchIcon, match: ['search', 'artist'] },
  { href: '#/library', label: 'Bibliothèque', icon: LibraryIcon, match: ['library', 'playlist'] },
] as const;

export function newPlaylistAndOpen() {
  const id = createPlaylist();
  if (id) navigate(`/playlist/${id}?edit`);
  else toast('Nombre maximum de playlists atteint.');
}

export function Sidebar({ route }: { route: Route }) {
  const playlists = useStore(library, (s) => s.playlists);
  return (
    <aside className="sidebar">
      <Logo />
      <nav className="sidebar-nav" aria-label="Navigation principale">
        {LINKS.map(({ href, label, icon: Icon, match }) => (
          <a
            key={href}
            href={href}
            className={`nav-link${(match as readonly string[]).includes(route.name) ? ' is-active' : ''}`}
            aria-current={(match as readonly string[]).includes(route.name) ? 'page' : undefined}
          >
            <Icon />
            {label}
          </a>
        ))}
      </nav>
      <div className="sidebar-section">
        <div className="sidebar-section-head">
          <span>Mes playlists</span>
          <button type="button" className="icon-btn" onClick={newPlaylistAndOpen} aria-label="Créer une playlist" title="Créer une playlist">
            <PlusIcon size={18} />
          </button>
        </div>
        <ul className="sidebar-playlists">
          {playlists.map((p) => (
            <li key={p.id}>
              <a
                href={`#/playlist/${p.id}`}
                className={`sidebar-playlist${route.name === 'playlist' && route.id === p.id ? ' is-active' : ''}`}
              >
                {p.name}
              </a>
            </li>
          ))}
          {playlists.length === 0 && <li className="muted small sidebar-hint">Crée ta première playlist avec le +</li>}
        </ul>
      </div>
    </aside>
  );
}

export function TabBar({ route }: { route: Route }) {
  return (
    <nav className="tabbar" aria-label="Navigation principale">
      {LINKS.map(({ href, label, icon: Icon, match }) => {
        const active = (match as readonly string[]).includes(route.name);
        return (
          <a key={href} href={href} className={`tab${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
            <Icon />
            <span>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
