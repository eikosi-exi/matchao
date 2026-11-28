import { useEffect, useRef, useState } from 'react';
import { searchArtists, searchTracks } from '../api/audius';
import { ArtistCard, ErrorState, GenreCard, Section, Shelf, SkeletonTracks } from '../components/Cards';
import { CloseIcon, SearchIcon } from '../components/Icons';
import { TrackList } from '../components/TrackList';
import { GENRES } from '../lib/genres';
import { navigate, searchPath } from '../lib/router';
import { useAsync } from '../lib/useAsync';

export function SearchPage({ query }: { query: string }) {
  const [value, setValue] = useState(query);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query) inputRef.current?.focus();
  }, []);

  // Synchronise le champ quand on navigue (retour arrière, lien…).
  useEffect(() => {
    setValue((v) => (v.trim() === query ? v : query));
  }, [query]);

  useEffect(() => {
    const q = value.trim();
    if (q === query) return;
    const timer = setTimeout(() => navigate(searchPath(q), { replace: true }), 350);
    return () => clearTimeout(timer);
  }, [value, query]);

  return (
    <div className="page">
      <header className="page-head">
        <h1>Rechercher</h1>
      </header>
      <form
        className="search-box"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          inputRef.current?.blur();
          navigate(searchPath(value.trim()), { replace: true });
        }}
      >
        <SearchIcon size={20} />
        <input
          ref={inputRef}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Un titre, un artiste…"
          aria-label="Rechercher un titre ou un artiste"
          maxLength={100}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
        {value && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setValue('');
              inputRef.current?.focus();
            }}
            aria-label="Effacer la recherche"
          >
            <CloseIcon size={18} />
          </button>
        )}
      </form>

      {query ? (
        <SearchResults query={query} />
      ) : (
        <Section title="Parcourir les styles">
          <div className="grid">
            {GENRES.map((g) => (
              <GenreCard key={g.slug} genre={g} />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function SearchResults({ query }: { query: string }) {
  const [state, retry] = useAsync(
    async (signal) => {
      const [artists, tracks] = await Promise.all([searchArtists(query, signal), searchTracks(query, signal)]);
      return { artists, tracks };
    },
    [query],
  );

  if (state.status === 'loading') return <SkeletonTracks />;
  if (state.status === 'error') return <ErrorState message={state.error} onRetry={retry} />;

  const { artists, tracks } = state.data;
  if (!artists.length && !tracks.length) {
    return (
      <div className="empty">
        <h2>Aucun résultat pour « {query} »</h2>
        <p className="muted">Vérifie l’orthographe ou essaie un autre mot-clé.</p>
      </div>
    );
  }

  return (
    <>
      {artists.length > 0 && (
        <Section title="Artistes">
          <Shelf>
            {artists.map((a) => (
              <ArtistCard key={a.id} artist={a} />
            ))}
          </Shelf>
        </Section>
      )}
      {tracks.length > 0 && (
        <Section title="Titres">
          <TrackList tracks={tracks} />
        </Section>
      )}
    </>
  );
}
