import { useState } from 'react';
import { NoteIcon } from './Icons';

interface CoverProps {
  src: string | null;
  size?: 'sm' | 'md' | 'lg' | 'fill';
  round?: boolean;
  alt?: string;
}

export function Cover({ src, size = 'sm', round = false, alt = '' }: CoverProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const className = `cover cover-${size}${round ? ' cover-round' : ''}`;
  if (!src || failed === src) {
    return (
      <div className={`${className} cover-empty`} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <NoteIcon size={size === 'sm' ? 18 : 40} />
      </div>
    );
  }
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setFailed(src)}
    />
  );
}

export function Mosaic({ images }: { images: (string | null)[] }) {
  const tiles = images.filter((x): x is string => !!x).slice(0, 4);
  if (tiles.length < 4) return <Cover src={tiles[0] ?? null} size="fill" />;
  return (
    <div className="mosaic">
      {tiles.map((src, i) => (
        <Cover key={i} src={src} size="fill" />
      ))}
    </div>
  );
}
