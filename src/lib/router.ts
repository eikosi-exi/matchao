import { useEffect, useState } from 'react';
import { isValidId } from '../api/audius';

export type Route =
  | { name: 'home' }
  | { name: 'search'; query: string }
  | { name: 'artist'; id: string }
  | { name: 'genre'; slug: string }
  | { name: 'library' }
  | { name: 'playlist'; id: string; edit: boolean }
  | { name: 'notfound' };

const SLUG_RE = /^[a-z0-9-]{1,40}$/;
const PLAYLIST_RE = /^[a-z0-9-]{8,64}$/;

export function parseRoute(hash: string): Route {
  const raw = hash.replace(/^#/, '') || '/';
  const [path = '/', search = ''] = raw.split('?');
  const [section, param] = path.split('/').filter(Boolean);

  switch (section) {
    case undefined:
      return { name: 'home' };
    case 'search':
      return { name: 'search', query: (new URLSearchParams(search).get('q') ?? '').slice(0, 100) };
    case 'library':
      return { name: 'library' };
    case 'artist':
      return param && isValidId(param) ? { name: 'artist', id: param } : { name: 'notfound' };
    case 'genre':
      return param && SLUG_RE.test(param) ? { name: 'genre', slug: param } : { name: 'notfound' };
    case 'playlist':
      return param && PLAYLIST_RE.test(param)
        ? { name: 'playlist', id: param, edit: new URLSearchParams(search).has('edit') }
        : { name: 'notfound' };
    default:
      return { name: 'notfound' };
  }
}

export function navigate(path: string, { replace = false } = {}) {
  const hash = `#${path}`;
  if (location.hash === hash) return;
  if (replace) location.replace(hash);
  else location.hash = hash;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const onChange = () => {
      const next = parseRoute(location.hash);
      setRoute((prev) => {
        if (prev.name !== next.name) document.getElementById('main')?.scrollTo(0, 0);
        return next;
      });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export const searchPath = (query: string) => (query ? `/search?q=${encodeURIComponent(query)}` : '/search');
