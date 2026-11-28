import type { ReactNode } from 'react';
import type { Artist, Track } from '../api/audius';
import type { Genre } from '../lib/genres';
import { playTracks } from '../lib/player';
import { Cover } from './Cover';
import { PlayIcon, VerifiedIcon } from './Icons';

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function GenreCover({ genre, large = false }: { genre: Genre; large?: boolean }) {
  return (
    <div
      className={`genre-cover${large ? ' genre-cover-lg' : ''}`}
      style={{ '--c1': genre.colors[0], '--c2': genre.colors[1] } as React.CSSProperties}
      aria-hidden="true"
    >
      <span className="genre-cover-kicker">Mix</span>
      <span className="genre-cover-label">{genre.label}</span>
      <span className="genre-cover-bars">
        <i />
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}

export function GenreCard({ genre }: { genre: Genre }) {
  return (
    <a href={`#/genre/${genre.slug}`} className="card genre-card">
      <GenreCover genre={genre} />
      <span className="card-title">Mix {genre.label}</span>
      <span className="card-sub">{genre.description}</span>
    </a>
  );
}

export function ArtistCard({ artist }: { artist: Artist }) {
  return (
    <a href={`#/artist/${artist.id}`} className="card artist-card">
      <Cover src={artist.avatarLarge ?? artist.avatar} size="fill" round />
      <span className="card-title">
        <span className="ellipsis">{artist.name}</span>
        {artist.verified && <VerifiedIcon size={14} className="accent" />}
      </span>
      <span className="card-sub">Artiste</span>
    </a>
  );
}

export function TrackCard({ tracks, index }: { tracks: Track[]; index: number }) {
  const track = tracks[index]!;
  return (
    <div className="card track-card">
      <button
        type="button"
        className="track-card-art"
        onClick={() => playTracks(tracks, index)}
        aria-label={`Écouter ${track.title} de ${track.artistName}`}
      >
        <Cover src={track.artworkLarge ?? track.artwork} size="fill" />
        <span className="card-play" aria-hidden="true">
          <PlayIcon size={20} />
        </span>
      </button>
      <span className="card-title ellipsis">{track.title}</span>
      <a className="card-sub ellipsis" href={`#/artist/${track.artistId}`}>
        {track.artistName}
      </a>
    </div>
  );
}

export function Shelf({ children }: { children: ReactNode }) {
  return <div className="shelf">{children}</div>;
}

export function Loading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state state-error" role="alert">
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export function SkeletonTracks({ rows = 8 }: { rows?: number }) {
  return (
    <div className="skeleton-list" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row">
          <span className="skeleton skeleton-cover" />
          <span className="skeleton-lines">
            <span className="skeleton skeleton-line" />
            <span className="skeleton skeleton-line short" />
          </span>
        </div>
      ))}
    </div>
  );
}
