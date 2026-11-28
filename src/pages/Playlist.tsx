import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Mosaic } from '../components/Cover';
import { EditIcon, TrashIcon } from '../components/Icons';
import { TrackList } from '../components/TrackList';
import { formatTotalDuration } from '../lib/format';
import { deletePlaylist, library, MAX_NAME_LENGTH, removeFromPlaylist, renamePlaylist } from '../lib/library';
import { navigate } from '../lib/router';
import { useStore } from '../lib/store';
import { toast } from '../lib/ui';
import { HeroActions } from './Genre';
import { NotFoundPage } from './NotFound';

export function PlaylistPage({ id, edit }: { id: string; edit: boolean }) {
  const playlist = useStore(library, (s) => s.playlists.find((p) => p.id === id));
  const [editing, setEditing] = useState(edit);
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setEditing(edit), [id, edit]);

  useEffect(() => {
    if (editing && playlist) {
      setName(playlist.name);
      requestAnimationFrame(() => inputRef.current?.select());
    }
    // Ne dépend volontairement que du passage en mode édition.
  }, [editing, id]);

  if (!playlist) return <NotFoundPage />;

  const total = playlist.tracks.reduce((sum, t) => sum + t.duration, 0);

  const save = (e?: FormEvent) => {
    e?.preventDefault();
    renamePlaylist(playlist.id, name);
    setEditing(false);
    if (edit) navigate(`/playlist/${playlist.id}`, { replace: true });
  };

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-art">
          <Mosaic images={playlist.tracks.map((t) => t.artworkLarge ?? t.artwork)} />
        </div>
        <div className="hero-text">
          <span className="kicker">Playlist</span>
          {editing ? (
            <form onSubmit={save} className="rename-form">
              <input
                ref={inputRef}
                className="input input-title"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => save()}
                onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
                maxLength={MAX_NAME_LENGTH}
                aria-label="Nom de la playlist"
                autoComplete="off"
                spellCheck={false}
              />
            </form>
          ) : (
            <h1>
              <button type="button" className="title-btn" onClick={() => setEditing(true)} title="Renommer">
                {playlist.name}
                <EditIcon size={18} className="title-btn-icon" />
              </button>
            </h1>
          )}
          <p className="muted small">
            {playlist.tracks.length} titre{playlist.tracks.length > 1 ? 's' : ''}
            {total > 0 && ` · ${formatTotalDuration(total)}`}
          </p>
        </div>
      </header>

      <div className="hero-actions-row">
        <HeroActions tracks={playlist.tracks} />
        <button
          type="button"
          className="icon-btn"
          aria-label="Supprimer la playlist"
          title="Supprimer la playlist"
          onClick={() => {
            if (window.confirm(`Supprimer la playlist « ${playlist.name} » ?`)) {
              deletePlaylist(playlist.id);
              toast('Playlist supprimée.');
              navigate('/library', { replace: true });
            }
          }}
        >
          <TrashIcon />
        </button>
      </div>

      {playlist.tracks.length === 0 ? (
        <div className="empty">
          <h2>Cette playlist est vide</h2>
          <p className="muted">Cherche un titre et appuie sur + pour l’ajouter ici.</p>
          <a className="btn btn-primary" href="#/search">
            Rechercher de la musique
          </a>
        </div>
      ) : (
        <TrackList
          tracks={playlist.tracks}
          numbered
          onRemove={(track) => {
            removeFromPlaylist(playlist.id, track.id);
            toast('Titre retiré de la playlist.');
          }}
        />
      )}
    </div>
  );
}
