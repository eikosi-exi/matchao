import { useEffect, useState } from 'react';
import { getAllArtistTracks, getArtist, type Track } from '../api/audius';
import { ErrorState, Loading, SkeletonTracks } from '../components/Cards';
import { Cover } from '../components/Cover';
import { VerifiedIcon } from '../components/Icons';
import { TrackList } from '../components/TrackList';
import { plural } from '../lib/format';
import { useAsync } from '../lib/useAsync';
import { HeroActions } from './Genre';

type TracksState = { tracks: Track[]; done: boolean; error: string | null };

export function ArtistPage({ id }: { id: string }) {
  const [artist, retryArtist] = useAsync((signal) => getArtist(id, signal), [id]);
  const [state, setState] = useState<TracksState>({ tracks: [], done: false, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ tracks: [], done: false, error: null });
    getAllArtistTracks(id, (tracks) => setState((s) => ({ ...s, tracks })), controller.signal).then(
      () => !controller.signal.aborted && setState((s) => ({ ...s, done: true })),
      (err: unknown) => {
        if (controller.signal.aborted) return;
        setState((s) => ({ ...s, done: true, error: err instanceof Error ? err.message : 'Erreur' }));
      },
    );
    return () => controller.abort();
  }, [id, attempt]);

  if (artist.status === 'loading') return <div className="page"><Loading /></div>;
  if (artist.status === 'error') {
    return (
      <div className="page">
        <ErrorState message={artist.error === 'Introuvable' ? 'Artiste introuvable.' : artist.error} onRetry={retryArtist} />
      </div>
    );
  }

  const a = artist.data;
  const { tracks, done, error } = state;

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-art hero-art-round">
          <Cover src={a.avatarLarge ?? a.avatar} size="fill" round alt={`Photo de ${a.name}`} />
        </div>
        <div className="hero-text">
          <span className="kicker">
            {a.verified && <VerifiedIcon size={16} className="accent" />} Artiste{a.verified ? ' vérifié' : ''}
          </span>
          <h1>{a.name}</h1>
          <p className="muted small">
            {plural(done ? tracks.length : Math.max(a.trackCount, tracks.length), 'titre', 'titres')} ·{' '}
            {plural(a.followers, 'abonné', 'abonnés')}
          </p>
        </div>
      </header>

      <HeroActions tracks={tracks} />

      {tracks.length === 0 && !done && <SkeletonTracks rows={10} />}
      {tracks.length > 0 && <TrackList tracks={tracks} numbered hideArtist />}
      {!done && tracks.length > 0 && <Loading label={`Chargement de la discographie… ${tracks.length} titres`} />}
      {error && <ErrorState message={error} onRetry={() => setAttempt((n) => n + 1)} />}
      {done && !error && tracks.length === 0 && (
        <div className="empty">
          <p className="muted">Cet artiste n’a pas encore de titre disponible à l’écoute.</p>
        </div>
      )}
    </div>
  );
}
