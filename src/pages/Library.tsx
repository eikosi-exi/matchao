import { Mosaic } from '../components/Cover';
import { PlusIcon, ShieldIcon } from '../components/Icons';
import { newPlaylistAndOpen } from '../components/Navigation';
import { formatTotalDuration } from '../lib/format';
import { clearRecent, library, wipeLibrary } from '../lib/library';
import { useStore } from '../lib/store';
import { toast } from '../lib/ui';

export function LibraryPage() {
  const playlists = useStore(library, (s) => s.playlists);
  const recentCount = useStore(library, (s) => s.recent.length);

  return (
    <div className="page">
      <header className="page-head page-head-row">
        <h1>Bibliothèque</h1>
        <button type="button" className="btn btn-primary" onClick={newPlaylistAndOpen}>
          <PlusIcon size={18} /> Nouvelle playlist
        </button>
      </header>

      {playlists.length === 0 ? (
        <div className="empty">
          <h2>Crée ta première playlist</h2>
          <p className="muted">
            Appuie sur <strong>+</strong> à côté d’un titre pour l’ajouter à une playlist.
          </p>
        </div>
      ) : (
        <div className="grid">
          {playlists.map((p) => (
            <a key={p.id} href={`#/playlist/${p.id}`} className="card">
              <div className="card-art">
                <Mosaic images={p.tracks.map((t) => t.artworkLarge ?? t.artwork)} />
              </div>
              <span className="card-title ellipsis">{p.name}</span>
              <span className="card-sub">
                {p.tracks.length} titre{p.tracks.length > 1 ? 's' : ''}
                {p.tracks.length > 0 && ` · ${formatTotalDuration(p.tracks.reduce((s, t) => s + t.duration, 0))}`}
              </span>
            </a>
          ))}
        </div>
      )}

      <section className="privacy">
        <div className="privacy-head">
          <ShieldIcon className="accent" />
          <h2>Confidentialité</h2>
        </div>
        <ul className="privacy-list">
          <li>Aucun compte, aucune publicité, aucun traceur ni outil d’analyse.</li>
          <li>Tes playlists et ton historique restent uniquement sur cet appareil.</li>
          <li>Aucune donnée personnelle n’est envoyée : seules tes recherches transitent, de façon anonyme, vers le catalogue musical.</li>
        </ul>
        <div className="privacy-actions">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={recentCount === 0}
            onClick={() => {
              clearRecent();
              toast('Historique effacé.');
            }}
          >
            Effacer l’historique d’écoute
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (window.confirm('Effacer toutes tes playlists et ton historique ? Cette action est définitive.')) {
                wipeLibrary();
                toast('Toutes les données ont été effacées.');
              }
            }}
          >
            Tout effacer
          </button>
        </div>
      </section>
    </div>
  );
}
