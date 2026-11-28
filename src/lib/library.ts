import { sanitizeStoredTrack, type Track } from '../api/audius';
import { createStore } from './store';

/**
 * Bibliothèque locale : playlists et historique restent sur l'appareil.
 * Aucun compte, aucun serveur, aucune synchronisation.
 */

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
  createdAt: number;
  updatedAt: number;
}

interface LibraryState {
  playlists: Playlist[];
  recent: Track[];
}

const STORAGE_KEY = 'matchao.library.v1';
const MAX_PLAYLISTS = 500;
const MAX_TRACKS_PER_PLAYLIST = 5000;
const MAX_RECENT = 30;
export const MAX_NAME_LENGTH = 80;
const PLAYLIST_ID_RE = /^[a-z0-9-]{8,64}$/;

function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function cleanName(name: string): string {
  return name.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
}

function sanitizeTracks(raw: unknown, max: number): Track[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const tracks: Track[] = [];
  for (const item of raw.slice(0, max)) {
    const track = sanitizeStoredTrack(item);
    if (track && !seen.has(track.id)) {
      seen.add(track.id);
      tracks.push(track);
    }
  }
  return tracks;
}

function sanitizePlaylist(raw: unknown): Playlist | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.id !== 'string' || !PLAYLIST_ID_RE.test(p.id)) return null;
  const name = typeof p.name === 'string' ? cleanName(p.name) : '';
  const time = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : Date.now());
  return {
    id: p.id,
    name: name || 'Playlist',
    tracks: sanitizeTracks(p.tracks, MAX_TRACKS_PER_PLAYLIST),
    createdAt: time(p.createdAt),
    updatedAt: time(p.updatedAt),
  };
}

function load(): LibraryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { playlists: [], recent: [] };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) throw new Error('corrupted');
    const data = parsed as Record<string, unknown>;
    const playlists = Array.isArray(data.playlists)
      ? data.playlists.slice(0, MAX_PLAYLISTS).map(sanitizePlaylist).filter((p): p is Playlist => p !== null)
      : [];
    return { playlists, recent: sanitizeTracks(data.recent, MAX_RECENT) };
  } catch {
    return { playlists: [], recent: [] };
  }
}

export const library = createStore<LibraryState>(load());

let saveError: ((message: string) => void) | null = null;
export const onSaveError = (handler: (message: string) => void) => {
  saveError = handler;
};

// Vrai pendant qu'on applique un état venu d'un autre onglet : on ne le réécrit pas,
// sinon les onglets se renverraient la balle et pourraient écraser une modification.
let applyingExternal = false;

library.subscribe(() => {
  if (applyingExternal) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library.get()));
  } catch {
    saveError?.("Impossible d'enregistrer : l'espace de stockage est plein.");
  }
});

// Synchronise les onglets ouverts en même temps.
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  applyingExternal = true;
  try {
    library.set(load());
  } finally {
    applyingExternal = false;
  }
});

const updatePlaylist = (id: string, fn: (p: Playlist) => Playlist) =>
  library.set((s) => ({
    ...s,
    playlists: s.playlists.map((p) => (p.id === id ? { ...fn(p), updatedAt: Date.now() } : p)),
  }));

export function createPlaylist(name?: string): string | null {
  const { playlists } = library.get();
  if (playlists.length >= MAX_PLAYLISTS) return null;
  const id = newId();
  const now = Date.now();
  const finalName = cleanName(name ?? '') || `Ma playlist n°${playlists.length + 1}`;
  library.set((s) => ({
    ...s,
    playlists: [{ id, name: finalName, tracks: [], createdAt: now, updatedAt: now }, ...s.playlists],
  }));
  return id;
}

export function renamePlaylist(id: string, name: string) {
  const finalName = cleanName(name);
  if (finalName) updatePlaylist(id, (p) => ({ ...p, name: finalName }));
}

export function deletePlaylist(id: string) {
  library.set((s) => ({ ...s, playlists: s.playlists.filter((p) => p.id !== id) }));
}

export type AddResult = 'added' | 'exists' | 'full';

export function addToPlaylist(id: string, track: Track): AddResult {
  const playlist = library.get().playlists.find((p) => p.id === id);
  if (!playlist) return 'full';
  if (playlist.tracks.some((t) => t.id === track.id)) return 'exists';
  if (playlist.tracks.length >= MAX_TRACKS_PER_PLAYLIST) return 'full';
  updatePlaylist(id, (p) => ({ ...p, tracks: [...p.tracks, track] }));
  return 'added';
}

export function removeFromPlaylist(id: string, trackId: string) {
  updatePlaylist(id, (p) => ({ ...p, tracks: p.tracks.filter((t) => t.id !== trackId) }));
}

export function addRecent(track: Track) {
  library.set((s) => ({
    ...s,
    recent: [track, ...s.recent.filter((t) => t.id !== track.id)].slice(0, MAX_RECENT),
  }));
}

export function clearRecent() {
  library.set((s) => ({ ...s, recent: [] }));
}

export function wipeLibrary() {
  library.set({ playlists: [], recent: [] });
  try {
    localStorage.clear();
  } catch {
    /* stockage indisponible : rien à effacer */
  }
}
