/**
 * Client du catalogue Audius (https://audius.org) : API publique, sans clé,
 * qui fournit des titres complets diffusés légalement par leurs artistes.
 *
 * Toutes les réponses sont validées et normalisées avant d'atteindre l'UI :
 * aucune donnée distante n'est utilisée telle quelle.
 */

const API_BASE = 'https://api.audius.co/v1';
// Identifiant public de l'application exigé par Audius (ce n'est pas un secret).
const APP_NAME = 'matchao';
const TIMEOUT_MS = 12_000;
const CACHE_TTL_MS = 5 * 60_000;
const ID_RE = /^[A-Za-z0-9]{1,32}$/;

export interface Track {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  artwork: string | null;
  artworkLarge: string | null;
  duration: number;
  genre: string;
  plays: number;
}

export interface Artist {
  id: string;
  name: string;
  handle: string;
  avatar: string | null;
  avatarLarge: string | null;
  trackCount: number;
  followers: number;
  verified: boolean;
}

export class ApiError extends Error {
  constructor(message: string, readonly status = 0) {
    super(message);
    this.name = 'ApiError';
  }
}

export const isValidId = (id: unknown): id is string => typeof id === 'string' && ID_RE.test(id);

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

const text = (v: unknown, max = 200): string =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max) : '';

const count = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;

export function safeHttpsUrl(v: unknown): string | null {
  if (typeof v !== 'string' || v.length > 2048) return null;
  try {
    const url = new URL(v);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function image(v: unknown, size: '150x150' | '480x480' | '1000x1000'): string | null {
  return isObject(v) ? safeHttpsUrl(v[size]) : null;
}

function parseTrack(raw: unknown): Track | null {
  if (!isObject(raw) || !isValidId(raw.id)) return null;
  if (raw.is_streamable === false || raw.is_delete === true || raw.is_unlisted === true) return null;
  if (isObject(raw.access) && raw.access.stream === false) return null;
  const user = isObject(raw.user) ? raw.user : {};
  if (!isValidId(user.id)) return null;
  const title = text(raw.title);
  if (!title) return null;
  return {
    id: raw.id,
    title,
    artistId: user.id,
    artistName: text(user.name, 100) || text(user.handle, 100) || 'Artiste inconnu',
    artwork: image(raw.artwork, '150x150'),
    artworkLarge: image(raw.artwork, '480x480') ?? image(raw.artwork, '1000x1000'),
    duration: count(raw.duration),
    genre: text(raw.genre, 40),
    plays: count(raw.play_count),
  };
}

function parseArtist(raw: unknown): Artist | null {
  if (!isObject(raw) || !isValidId(raw.id)) return null;
  if (raw.is_deactivated === true) return null;
  const name = text(raw.name, 100) || text(raw.handle, 100);
  if (!name) return null;
  return {
    id: raw.id,
    name,
    handle: text(raw.handle, 60),
    avatar: image(raw.profile_picture, '150x150'),
    avatarLarge: image(raw.profile_picture, '480x480') ?? image(raw.profile_picture, '1000x1000'),
    trackCount: count(raw.track_count),
    followers: count(raw.follower_count),
    verified: raw.is_verified === true,
  };
}

const parseList = <T>(data: unknown, parse: (raw: unknown) => T | null): T[] =>
  Array.isArray(data) ? data.map(parse).filter((x): x is T => x !== null) : [];

const cache = new Map<string, { at: number; data: unknown }>();

async function request(path: string, params: Record<string, string | number> = {}, signal?: AbortSignal): Promise<unknown> {
  const url = new URL(API_BASE + path);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  url.searchParams.set('app_name', APP_NAME);
  const key = url.href;

  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      mode: 'cors',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new ApiError(res.status === 404 ? 'Introuvable' : 'Le service musical ne répond pas', res.status);
    if (!(res.headers.get('content-type') ?? '').includes('application/json')) throw new ApiError('Réponse inattendue');
    const body: unknown = await res.json();
    const data = isObject(body) ? body.data : undefined;
    cache.set(key, { at: Date.now(), data });
    if (cache.size > 200) cache.delete(cache.keys().next().value as string);
    return data;
  } catch (err) {
    if (signal?.aborted) throw err;
    if (err instanceof ApiError) throw err;
    throw new ApiError('Connexion impossible. Vérifie ta connexion internet.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

const cleanQuery = (q: string) => q.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 100);

export async function searchTracks(query: string, signal?: AbortSignal): Promise<Track[]> {
  const q = cleanQuery(query);
  if (!q) return [];
  return parseList(await request('/tracks/search', { query: q, limit: 50 }, signal), parseTrack);
}

export async function searchArtists(query: string, signal?: AbortSignal): Promise<Artist[]> {
  const q = cleanQuery(query);
  if (!q) return [];
  return parseList(await request('/users/search', { query: q, limit: 12 }, signal), parseArtist);
}

export async function getTrending(genre: string | null, signal?: AbortSignal): Promise<Track[]> {
  const params: Record<string, string | number> = { time: 'week', limit: 50 };
  if (genre) params.genre = genre;
  return parseList(await request('/tracks/trending', params, signal), parseTrack);
}

export async function getArtist(id: string, signal?: AbortSignal): Promise<Artist> {
  if (!isValidId(id)) throw new ApiError('Introuvable', 404);
  const artist = parseArtist(await request(`/users/${encodeURIComponent(id)}`, {}, signal));
  if (!artist) throw new ApiError('Introuvable', 404);
  return artist;
}

const PAGE_SIZE = 100;
const MAX_ARTIST_TRACKS = 2000;

/** Charge toute la discographie d'un artiste, page par page. */
export async function getAllArtistTracks(
  id: string,
  onPage: (tracks: Track[]) => void,
  signal?: AbortSignal,
): Promise<Track[]> {
  if (!isValidId(id)) throw new ApiError('Introuvable', 404);
  const all: Track[] = [];
  const seen = new Set<string>();
  for (let offset = 0; offset < MAX_ARTIST_TRACKS; offset += PAGE_SIZE) {
    const data = await request(
      `/users/${encodeURIComponent(id)}/tracks`,
      { limit: PAGE_SIZE, offset, sort: 'plays' },
      signal,
    );
    const rawCount = Array.isArray(data) ? data.length : 0;
    for (const track of parseList(data, parseTrack)) {
      if (!seen.has(track.id)) {
        seen.add(track.id);
        all.push(track);
      }
    }
    onPage(all.slice());
    if (rawCount < PAGE_SIZE) break;
  }
  return all;
}

export function streamUrl(trackId: string): string {
  if (!isValidId(trackId)) throw new ApiError('Titre invalide');
  return `${API_BASE}/tracks/${encodeURIComponent(trackId)}/stream?app_name=${APP_NAME}`;
}

/** Valide un titre relu depuis le stockage local (données potentiellement altérées). */
export function sanitizeStoredTrack(raw: unknown): Track | null {
  if (!isObject(raw) || !isValidId(raw.id) || !isValidId(raw.artistId)) return null;
  const title = text(raw.title);
  if (!title) return null;
  return {
    id: raw.id,
    title,
    artistId: raw.artistId,
    artistName: text(raw.artistName, 100) || 'Artiste inconnu',
    artwork: safeHttpsUrl(raw.artwork),
    artworkLarge: safeHttpsUrl(raw.artworkLarge),
    duration: count(raw.duration),
    genre: text(raw.genre, 40),
    plays: count(raw.plays),
  };
}
