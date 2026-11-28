import { useEffect, useState } from 'react';
import { formatTime } from '../lib/format';
import {
  cycleRepeat,
  next,
  previous,
  seek,
  setVolume,
  toggleShuffle,
  togglePlay,
  useCurrentTrack,
  usePlayer,
} from '../lib/player';
import { openAddToPlaylist, setNowPlayingOpen } from '../lib/ui';
import { useStore } from '../lib/store';
import { ui } from '../lib/ui';
import { Cover } from './Cover';
import {
  ChevronDownIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  PrevIcon,
  RepeatIcon,
  ShuffleIcon,
  VolumeIcon,
} from './Icons';

function PlayButton({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const playing = usePlayer((s) => s.playing);
  const buffering = usePlayer((s) => s.buffering);
  return (
    <button
      type="button"
      className={`play-btn play-btn-${size}${buffering && playing ? ' is-buffering' : ''}`}
      onClick={togglePlay}
      aria-label={playing ? 'Pause' : 'Lecture'}
    >
      {playing ? <PauseIcon size={size === 'lg' ? 28 : 20} /> : <PlayIcon size={size === 'lg' ? 28 : 20} />}
    </button>
  );
}

function Controls({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const shuffle = usePlayer((s) => s.shuffle);
  const repeat = usePlayer((s) => s.repeat);
  const repeatLabel = { off: 'Répéter : désactivé', all: 'Répéter : tout', one: 'Répéter : ce titre' }[repeat];
  return (
    <div className={`controls controls-${size}`}>
      <button
        type="button"
        className={`icon-btn${shuffle ? ' is-on' : ''}`}
        onClick={toggleShuffle}
        aria-label="Lecture aléatoire"
        aria-pressed={shuffle}
        title="Lecture aléatoire"
      >
        <ShuffleIcon size={18} />
      </button>
      <button type="button" className="icon-btn" onClick={previous} aria-label="Titre précédent" title="Précédent">
        <PrevIcon />
      </button>
      <PlayButton size={size} />
      <button type="button" className="icon-btn" onClick={() => next()} aria-label="Titre suivant" title="Suivant">
        <NextIcon />
      </button>
      <button
        type="button"
        className={`icon-btn${repeat !== 'off' ? ' is-on' : ''}`}
        onClick={cycleRepeat}
        aria-label={repeatLabel}
        title={repeatLabel}
      >
        <RepeatIcon size={18} one={repeat === 'one'} />
      </button>
    </div>
  );
}

function SeekBar() {
  const position = usePlayer((s) => s.position);
  const duration = usePlayer((s) => s.duration);
  const [dragging, setDragging] = useState<number | null>(null);
  const value = dragging ?? position;
  const max = duration || 1;
  const commit = () => {
    if (dragging !== null) seek(dragging);
    setDragging(null);
  };
  return (
    <div className="seek">
      <span className="time">{formatTime(value)}</span>
      <input
        type="range"
        className="range"
        min={0}
        max={max}
        step={0.1}
        value={Math.min(value, max)}
        style={{ '--progress': `${(Math.min(value, max) / max) * 100}%` } as React.CSSProperties}
        onChange={(e) => setDragging(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        aria-label="Position dans le titre"
        aria-valuetext={`${formatTime(value)} sur ${formatTime(duration)}`}
      />
      <span className="time">{formatTime(duration)}</span>
    </div>
  );
}

function VolumeControl() {
  const volume = usePlayer((s) => s.volume);
  const [lastVolume, setLastVolume] = useState(0.8);
  const muted = volume === 0;
  return (
    <div className="volume">
      <button
        type="button"
        className="icon-btn"
        onClick={() => {
          if (muted) setVolume(lastVolume || 0.8);
          else {
            setLastVolume(volume);
            setVolume(0);
          }
        }}
        aria-label={muted ? 'Réactiver le son' : 'Couper le son'}
      >
        <VolumeIcon size={18} muted={muted} />
      </button>
      <input
        type="range"
        className="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        style={{ '--progress': `${volume * 100}%` } as React.CSSProperties}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label="Volume"
      />
    </div>
  );
}

export function PlayerBar() {
  const track = useCurrentTrack();
  const position = usePlayer((s) => s.position);
  const duration = usePlayer((s) => s.duration);
  if (!track) return null;

  return (
    <footer className="player" aria-label="Lecteur">
      <div className="player-mini-progress" style={{ width: `${duration ? (position / duration) * 100 : 0}%` }} />
      <div className="player-track">
        <button type="button" className="player-cover" onClick={() => setNowPlayingOpen(true)} aria-label="Ouvrir le lecteur">
          <Cover src={track.artwork} />
        </button>
        <div className="player-text" onClick={() => setNowPlayingOpen(true)}>
          <span className="player-title">{track.title}</span>
          <a className="player-artist" href={`#/artist/${track.artistId}`} onClick={(e) => e.stopPropagation()}>
            {track.artistName}
          </a>
        </div>
        <button
          type="button"
          className="icon-btn player-add"
          onClick={() => openAddToPlaylist(track)}
          aria-label="Ajouter à une playlist"
          title="Ajouter à une playlist"
        >
          <PlusIcon size={18} />
        </button>
      </div>
      <div className="player-center">
        <Controls />
        <SeekBar />
      </div>
      <div className="player-mobile-play">
        <PlayButton />
      </div>
      <div className="player-right">
        <VolumeControl />
      </div>
    </footer>
  );
}

export function NowPlaying() {
  const open = useStore(ui, (s) => s.nowPlayingOpen);
  const track = useCurrentTrack();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setNowPlayingOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (open && !track) setNowPlayingOpen(false);
  }, [open, track]);

  if (!open || !track) return null;

  return (
    <div className="now-playing" role="dialog" aria-modal="true" aria-label="Lecture en cours">
      <div className="now-playing-bg" style={{ backgroundImage: track.artworkLarge ? `url("${track.artworkLarge}")` : undefined }} />
      <div className="now-playing-inner">
        <header className="now-playing-head">
          <button type="button" className="icon-btn" onClick={() => setNowPlayingOpen(false)} aria-label="Fermer le lecteur" autoFocus>
            <ChevronDownIcon size={26} />
          </button>
          <span className="now-playing-label">Lecture en cours</span>
          <span className="icon-btn-spacer" />
        </header>
        <div className="now-playing-art">
          <Cover src={track.artworkLarge ?? track.artwork} size="fill" alt={`Pochette de ${track.title}`} />
        </div>
        <div className="now-playing-meta">
          <div className="now-playing-text">
            <h2 className="now-playing-title">{track.title}</h2>
            <a
              className="now-playing-artist"
              href={`#/artist/${track.artistId}`}
              onClick={() => setNowPlayingOpen(false)}
            >
              {track.artistName}
            </a>
          </div>
          <button type="button" className="icon-btn" onClick={() => openAddToPlaylist(track)} aria-label="Ajouter à une playlist">
            <PlusIcon size={24} />
          </button>
        </div>
        <SeekBar />
        <Controls size="lg" />
        <div className="now-playing-volume">
          <VolumeControl />
        </div>
      </div>
    </div>
  );
}
