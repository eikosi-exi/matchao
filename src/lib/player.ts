import { streamUrl, type Track } from '../api/audius';
import { shuffled } from './format';
import { addRecent } from './library';
import { createStore, useStore } from './store';
import { toast } from './ui';

export type RepeatMode = 'off' | 'all' | 'one';

interface PlayerState {
  queue: Track[];
  index: number;
  playing: boolean;
  buffering: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number;
  position: number;
  duration: number;
}

const VOLUME_KEY = 'matchao.volume';

function storedVolume(): number {
  try {
    const v = Number(localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(v) && v >= 0 && v <= 1 && localStorage.getItem(VOLUME_KEY) !== null ? v : 0.8;
  } catch {
    return 0.8;
  }
}

export const player = createStore<PlayerState>({
  queue: [],
  index: -1,
  playing: false,
  buffering: false,
  shuffle: false,
  repeat: 'off',
  volume: storedVolume(),
  position: 0,
  duration: 0,
});

const audio = new Audio();
audio.preload = 'auto';
audio.volume = player.get().volume;

/** File d'origine, conservée pour pouvoir désactiver la lecture aléatoire. */
let originalQueue: Track[] = [];
let consecutiveErrors = 0;

const patch = (p: Partial<PlayerState>) => player.set((s) => ({ ...s, ...p }));
const current = (): Track | undefined => {
  const s = player.get();
  return s.queue[s.index];
};

function load(autoplay = true) {
  const track = current();
  if (!track) return;
  audio.src = streamUrl(track.id);
  patch({ position: 0, duration: track.duration, buffering: true });
  updateMediaSession(track);
  addRecent(track);
  if (autoplay) {
    audio.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === 'NotAllowedError') patch({ playing: false, buffering: false });
    });
  }
}

export function playTracks(tracks: Track[], startIndex = 0, { shuffle }: { shuffle?: boolean } = {}) {
  if (!tracks.length) return;
  const start = Math.min(Math.max(startIndex, 0), tracks.length - 1);
  originalQueue = tracks.slice();
  const useShuffle = shuffle ?? player.get().shuffle;
  if (useShuffle) {
    const first = shuffle ? shuffled(tracks)[0]! : tracks[start]!;
    const rest = shuffled(tracks.filter((t) => t.id !== first.id));
    patch({ queue: [first, ...rest], index: 0, shuffle: true });
  } else {
    patch({ queue: originalQueue, index: start, shuffle: false });
  }
  consecutiveErrors = 0;
  load();
}

export function togglePlay() {
  if (!current()) return;
  if (audio.paused) {
    if (!audio.src) load();
    else void audio.play().catch(() => patch({ playing: false }));
  } else {
    audio.pause();
  }
}

export function next(auto = false) {
  const { queue, index, repeat } = player.get();
  if (!queue.length) return;
  if (auto && repeat === 'one') {
    audio.currentTime = 0;
    void audio.play();
    return;
  }
  if (index < queue.length - 1) {
    patch({ index: index + 1 });
    load();
  } else if (repeat === 'all') {
    patch({ index: 0 });
    load();
  } else if (auto) {
    audio.pause();
    audio.currentTime = 0;
    patch({ playing: false, position: 0 });
  }
}

export function previous() {
  const { index } = player.get();
  if (audio.currentTime > 3 || index <= 0) {
    seek(0);
    return;
  }
  patch({ index: index - 1 });
  load();
}

export function seek(seconds: number) {
  if (!Number.isFinite(seconds)) return;
  const max = Number.isFinite(audio.duration) ? audio.duration : player.get().duration;
  audio.currentTime = Math.min(Math.max(seconds, 0), max || 0);
  patch({ position: audio.currentTime });
}

export function setVolume(volume: number) {
  const v = Math.min(Math.max(volume, 0), 1);
  audio.volume = v;
  patch({ volume: v });
  try {
    localStorage.setItem(VOLUME_KEY, String(v));
  } catch {
    /* préférence non sauvegardée */
  }
}

export function toggleShuffle() {
  const s = player.get();
  const track = current();
  if (!track) {
    patch({ shuffle: !s.shuffle });
    return;
  }
  if (!s.shuffle) {
    const rest = shuffled(s.queue.filter((t) => t.id !== track.id));
    patch({ shuffle: true, queue: [track, ...rest], index: 0 });
  } else {
    const queue = originalQueue.length ? originalQueue : s.queue;
    patch({ shuffle: false, queue, index: Math.max(queue.findIndex((t) => t.id === track.id), 0) });
  }
}

export function cycleRepeat() {
  const order: RepeatMode[] = ['off', 'all', 'one'];
  const { repeat } = player.get();
  patch({ repeat: order[(order.indexOf(repeat) + 1) % order.length]! });
}

audio.addEventListener('play', () => patch({ playing: true }));
audio.addEventListener('pause', () => patch({ playing: false }));
audio.addEventListener('playing', () => {
  consecutiveErrors = 0;
  patch({ buffering: false, playing: true });
});
audio.addEventListener('waiting', () => patch({ buffering: true }));
audio.addEventListener('timeupdate', () => patch({ position: audio.currentTime }));
audio.addEventListener('durationchange', () => {
  if (Number.isFinite(audio.duration)) patch({ duration: audio.duration });
});
audio.addEventListener('ended', () => next(true));
audio.addEventListener('error', () => {
  if (!audio.src) return;
  consecutiveErrors += 1;
  patch({ buffering: false });
  if (consecutiveErrors >= 5) {
    patch({ playing: false });
    toast('Lecture impossible pour le moment.');
    return;
  }
  toast('Titre indisponible, passage au suivant.');
  const { index, queue } = player.get();
  if (index < queue.length - 1) next();
  else patch({ playing: false });
});

function updateMediaSession(track: Track) {
  if (!('mediaSession' in navigator)) return;
  const artwork = track.artworkLarge ?? track.artwork;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: track.artistName,
    album: 'matchao',
    artwork: artwork ? [{ src: artwork, sizes: '480x480', type: 'image/jpeg' }] : [],
  });
}

if ('mediaSession' in navigator) {
  const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
    ['play', () => togglePlay()],
    ['pause', () => audio.pause()],
    ['previoustrack', () => previous()],
    ['nexttrack', () => next()],
    ['seekto', (d) => d.seekTime !== undefined && seek(d.seekTime)],
  ];
  for (const [action, handler] of handlers) {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
    } catch {
      /* action non supportée par ce navigateur */
    }
  }
}

export const useCurrentTrack = () => useStore(player, (s) => s.queue[s.index] ?? null);
export const useIsCurrent = (trackId: string) => useStore(player, (s) => s.queue[s.index]?.id === trackId);
export const usePlayer = <S>(selector: (s: PlayerState) => S) => useStore(player, selector);
