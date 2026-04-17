import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Photo } from '@/types';
import { distributeColumns } from '@/utils/photos';
import { useColumnCount } from '@/hooks/useColumnCount';
import { cn } from '@/utils/cn';

interface MasonryGridProps {
  photos: Photo[];
  onSelect: (index: number, source: Photo[]) => void;
  gap?: number;
  maxColumns?: number;
}

export const MasonryGrid = memo(function MasonryGrid({
  photos,
  onSelect,
  gap = 12,
  maxColumns,
}: MasonryGridProps) {
  const responsiveCols = useColumnCount();
  const columnCount = Math.min(responsiveCols, maxColumns ?? responsiveCols);

  const columns = useMemo(
    () => distributeColumns(photos, columnCount),
    [photos, columnCount],
  );

  if (!photos.length) {
    return (
      <div className="py-24 text-center text-ink-300 font-mono text-sm">
        No photos to show yet.
      </div>
    );
  }

  return (
    <div
      className="flex w-full"
      style={{ gap: `${gap}px` }}
      role="list"
    >
      {columns.map((col, colIndex) => (
        <div
          key={colIndex}
          className="flex-1 min-w-0 flex flex-col"
          style={{ gap: `${gap}px` }}
        >
          {col.map((photo) => {
            const flatIndex = photos.indexOf(photo);
            return (
              <MasonryTile
                key={photo.id}
                photo={photo}
                onClick={() => onSelect(flatIndex, photos)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
});

interface TileProps {
  photo: Photo;
  onClick: () => void;
}

function MasonryTile({ photo, onClick }: TileProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '100px' }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      role="listitem"
      aria-label={photo.caption || 'Open photo'}
      className={cn(
        'group relative block w-full overflow-hidden rounded-xl',
        'bg-ink-800 shimmer',
        'ring-1 ring-white/5 hover:ring-accent-saffron/40',
        'transition-all duration-300',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-saffron',
      )}
      style={{ aspectRatio: photo.aspectRatio || 1 }}
    >
      <img
        src={photo.thumbUrl}
        alt={photo.caption || ''}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        onLoad={(e) => {
          // Remove shimmer once loaded
          (e.currentTarget.parentElement as HTMLElement)?.classList.remove('shimmer');
        }}
      />

      {/* Hover caption */}
      {(photo.caption || photo.location) && (
        <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-ink-950/90 via-ink-950/40 to-transparent pointer-events-none">
          {photo.caption && (
            <div className="text-sm text-ink-50 font-medium line-clamp-2">
              {photo.caption}
            </div>
          )}
          {photo.location && (
            <div className="text-[0.7rem] font-mono tracking-wider text-accent-saffron mt-1">
              {photo.location.toUpperCase()}
            </div>
          )}
        </div>
      )}

      {/* Source tag (google/facebook/demo) */}
      {photo.source !== 'google' && photo.source !== 'demo' && (
        <span className="absolute top-2 right-2 text-[0.6rem] font-mono tracking-wider bg-ink-950/70 backdrop-blur rounded-full px-2 py-0.5 text-ink-100">
          {photo.source.toUpperCase()}
        </span>
      )}
    </motion.button>
  );
}
