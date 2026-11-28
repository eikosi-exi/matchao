import { useEffect, useRef, useState, type FormEvent } from 'react';
import { addToPlaylist, createPlaylist, library, MAX_NAME_LENGTH } from '../lib/library';
import { useStore } from '../lib/store';
import { closeAddToPlaylist, toast, ui } from '../lib/ui';
import { Cover, Mosaic } from './Cover';
import { CheckIcon, CloseIcon, PlusIcon } from './Icons';

export function AddToPlaylistSheet() {
  const track = useStore(ui, (s) => s.addingTrack);
  const playlists = useStore(library, (s) => s.playlists);
  const [name, setName] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!track) return;
    setName('');
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAddToPlaylist();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [track]);

  if (!track) return null;

  const add = (playlistId: string, playlistName: string) => {
    const result = addToPlaylist(playlistId, track);
    if (result === 'added') toast(`Ajouté à « ${playlistName} »`);
    else if (result === 'exists') toast(`Déjà dans « ${playlistName} »`);
    else toast('Cette playlist est pleine.');
    closeAddToPlaylist();
  };

  const create = (e: FormEvent) => {
    e.preventDefault();
    const id = createPlaylist(name);
    if (!id) {
      toast('Nombre maximum de playlists atteint.');
      return;
    }
    const created = library.get().playlists.find((p) => p.id === id);
    if (created) add(id, created.name);
  };

  return (
    <div className="sheet-backdrop" onClick={closeAddToPlaylist}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        tabIndex={-1}
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sheet-head">
          <Cover src={track.artwork} />
          <div className="sheet-head-text">
            <h2 id="sheet-title">Ajouter à une playlist</h2>
            <p className="muted ellipsis">
              {track.title} · {track.artistName}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={closeAddToPlaylist} aria-label="Fermer">
            <CloseIcon />
          </button>
        </header>

        <form className="sheet-create" onSubmit={create}>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={MAX_NAME_LENGTH}
            placeholder="Nouvelle playlist"
            aria-label="Nom de la nouvelle playlist"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn btn-primary">
            <PlusIcon size={18} /> Créer
          </button>
        </form>

        <ul className="sheet-list">
          {playlists.map((p) => {
            const contains = p.tracks.some((t) => t.id === track.id);
            return (
              <li key={p.id}>
                <button type="button" className="sheet-item" onClick={() => add(p.id, p.name)}>
                  <span className="sheet-item-cover">
                    <Mosaic images={p.tracks.map((t) => t.artwork)} />
                  </span>
                  <span className="sheet-item-text">
                    <span className="ellipsis">{p.name}</span>
                    <span className="muted small">
                      {p.tracks.length} titre{p.tracks.length > 1 ? 's' : ''}
                    </span>
                  </span>
                  {contains && <CheckIcon size={18} className="accent" />}
                </button>
              </li>
            );
          })}
          {playlists.length === 0 && <li className="muted sheet-empty">Tu n’as pas encore de playlist.</li>}
        </ul>
      </div>
    </div>
  );
}

export function Toasts() {
  const toasts = useStore(ui, (s) => s.toasts);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.message}
        </div>
      ))}
    </div>
  );
}
