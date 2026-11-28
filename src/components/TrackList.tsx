import { memo } from 'react';
import type { Track } from '../api/audius';
import { formatTime } from '../lib/format';
import { playTracks, togglePlay, useIsCurrent, usePlayer } from '../lib/player';
import { openAddToPlaylist } from '../lib/ui';
import { Cover } from './Cover';
import { CloseIcon, PauseIcon, PlayIcon, PlusIcon } from './Icons';

interface TrackListProps {
  tracks: Track[];
  numbered?: boolean;
  hideArtist?: boolean;
  onRemove?: (track: Track) => void;
}

export function TrackList({ tracks, numbered = false, hideArtist = false, onRemove }: TrackListProps) {
  return (
    <ol className="tracks">
      {tracks.map((track, i) => (
        <TrackRow
          key={track.id}
          track={track}
          index={i}
          list={tracks}
          numbered={numbered}
          hideArtist={hideArtist}
          onRemove={onRemove}
        />
      ))}
    </ol>
  );
}

interface RowProps {
  track: Track;
  index: number;
  list: Track[];
  numbered: boolean;
  hideArtist: boolean;
  onRemove?: (track: Track) => void;
}

const TrackRow = memo(function TrackRow({ track, index, list, numbered, hideArtist, onRemove }: RowProps) {
  const isCurrent = useIsCurrent(track.id);
  const playing = usePlayer((s) => s.playing);
  const active = isCurrent && playing;

  return (
    <li className={`track${isCurrent ? ' is-current' : ''}`}>
      <button
        type="button"
        className="track-main"
        onClick={isCurrent ? togglePlay : () => playTracks(list, index)}
        aria-label={`${active ? 'Mettre en pause' : 'Écouter'} ${track.title} de ${track.artistName}`}
      >
        {numbered && (
          <span className="track-num" aria-hidden="true">
            {active ? <Equalizer /> : index + 1}
          </span>
        )}
        <span className="track-cover">
          <Cover src={track.artwork} />
          <span className="track-cover-overlay" aria-hidden="true">
            {active ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
          </span>
        </span>
        <span className="track-text">
          <span className="track-title">{track.title}</span>
          {!hideArtist && <span className="track-artist">{track.artistName}</span>}
        </span>
      </button>
      {!hideArtist && (
        <a className="track-artist-link" href={`#/artist/${track.artistId}`}>
          {track.artistName}
        </a>
      )}
      <span className="track-duration">{formatTime(track.duration)}</span>
      <button
        type="button"
        className="icon-btn track-action"
        onClick={() => openAddToPlaylist(track)}
        aria-label={`Ajouter ${track.title} à une playlist`}
        title="Ajouter à une playlist"
      >
        <PlusIcon size={18} />
      </button>
      {onRemove && (
        <button
          type="button"
          className="icon-btn track-action"
          onClick={() => onRemove(track)}
          aria-label={`Retirer ${track.title} de la playlist`}
          title="Retirer"
        >
          <CloseIcon size={18} />
        </button>
      )}
    </li>
  );
});

export function Equalizer() {
  return (
    <span className="eq" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
