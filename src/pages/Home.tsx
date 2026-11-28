import { getTrending } from '../api/audius';
import { ErrorState, GenreCard, Section, Shelf, SkeletonTracks, TrackCard } from '../components/Cards';
import { TrackList } from '../components/TrackList';
import { greeting } from '../lib/format';
import { GENRES } from '../lib/genres';
import { library } from '../lib/library';
import { useStore } from '../lib/store';
import { useAsync } from '../lib/useAsync';

export function HomePage() {
  const recent = useStore(library, (s) => s.recent);
  const [trending, retry] = useAsync((signal) => getTrending(null, signal), []);

  return (
    <div className="page">
      <header className="page-head">
        <h1>{greeting()}</h1>
        <p className="muted">De la musique, rien que de la musique.</p>
      </header>

      {recent.length > 0 && (
        <Section title="Écoutés récemment">
          <Shelf>
            {recent.slice(0, 12).map((t, i) => (
              <TrackCard key={t.id} tracks={recent} index={i} />
            ))}
          </Shelf>
        </Section>
      )}

      <Section title="Tes mixes par style">
        <Shelf>
          {GENRES.map((g) => (
            <GenreCard key={g.slug} genre={g} />
          ))}
        </Shelf>
      </Section>

      <Section title="Tendances de la semaine">
        {trending.status === 'loading' && <SkeletonTracks />}
        {trending.status === 'error' && <ErrorState message={trending.error} onRetry={retry} />}
        {trending.status === 'success' && <TrackList tracks={trending.data.slice(0, 20)} numbered />}
      </Section>
    </div>
  );
}
