import { getTrending } from '../api/audius';
import { ErrorState, GenreCover, SkeletonTracks } from '../components/Cards';
import { PlayIcon, ShuffleIcon } from '../components/Icons';
import { TrackList } from '../components/TrackList';
import { formatTotalDuration } from '../lib/format';
import { genreBySlug } from '../lib/genres';
import { playTracks } from '../lib/player';
import { useAsync } from '../lib/useAsync';
import { NotFoundPage } from './NotFound';

export function GenrePage({ slug }: { slug: string }) {
  const genre = genreBySlug(slug);
  const [state, retry] = useAsync((signal) => getTrending(genre?.source ?? null, signal), [genre?.source]);
  if (!genre) return <NotFoundPage />;

  const tracks = state.status === 'success' ? state.data : [];
  const total = tracks.reduce((sum, t) => sum + t.duration, 0);

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-art">
          <GenreCover genre={genre} large />
        </div>
        <div className="hero-text">
          <span className="kicker">Mix généré</span>
          <h1>Mix {genre.label}</h1>
          <p className="muted">{genre.description} Renouvelé chaque semaine selon les tendances.</p>
          {tracks.length > 0 && (
            <p className="muted small">
              {tracks.length} titres · {formatTotalDuration(total)}
            </p>
          )}
        </div>
      </header>

      <HeroActions tracks={tracks} />

      {state.status === 'loading' && <SkeletonTracks rows={12} />}
      {state.status === 'error' && <ErrorState message={state.error} onRetry={retry} />}
      {state.status === 'success' && <TrackList tracks={tracks} numbered />}
    </div>
  );
}

export function HeroActions({ tracks }: { tracks: Parameters<typeof playTracks>[0] }) {
  const disabled = tracks.length === 0;
  return (
    <div className="hero-actions">
      <button
        type="button"
        className="play-btn play-btn-lg"
        disabled={disabled}
        onClick={() => playTracks(tracks, 0, { shuffle: false })}
        aria-label="Tout écouter"
        title="Tout écouter"
      >
        <PlayIcon size={26} />
      </button>
      <button
        type="button"
        className="btn btn-ghost"
        disabled={disabled}
        onClick={() => playTracks(tracks, 0, { shuffle: true })}
      >
        <ShuffleIcon size={18} /> Aléatoire
      </button>
    </div>
  );
}
