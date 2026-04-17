import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { Photo } from '@/types';
import { buildSmartSections } from '@/utils/photos';
import { SectionHeader } from './SectionHeader';

interface SmartSectionsProps {
  photos: Photo[];
  onSelect: (index: number, source: Photo[]) => void;
  onPlaySlideshow: (photos: Photo[]) => void;
}

export function SmartSections({ photos, onSelect, onPlaySlideshow }: SmartSectionsProps) {
  const sections = useMemo(() => buildSmartSections(photos), [photos]);

  if (!sections.length) return null;

  return (
    <section id="sections" className="py-20 sm:py-28 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Collections"
          title="Stories, not just files"
          subtitle="Automatically gathered from your albums, people and places."
        />

        <div className="mt-16 space-y-24">
          {sections.map((section) => (
            <SectionRow
              key={section.id}
              section={section}
              onSelect={(idx) => onSelect(idx, section.photos)}
              onPlay={() => onPlaySlideshow(section.photos)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionRow({
  section,
  onSelect,
  onPlay,
}: {
  section: { id: string; title: string; subtitle?: string; photos: Photo[] };
  onSelect: (index: number) => void;
  onPlay: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Header row */}
      <div className="flex items-end justify-between gap-6 mb-6">
        <div>
          <h3 className="display-l text-balance">{section.title}</h3>
          {section.subtitle && (
            <p className="mt-2 text-ink-300 max-w-xl text-pretty">
              {section.subtitle}
            </p>
          )}
        </div>
        <div className="shrink-0 flex items-center gap-3">
          <span className="hidden sm:inline-block text-xs font-mono tracking-wider text-ink-400">
            {section.photos.length} photos
          </span>
          <button
            type="button"
            onClick={onPlay}
            className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full glass-subtle hover:bg-white/10 text-ink-100 border border-ink-600"
          >
            Play
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal scroller */}
      <div
        className="flex gap-3 overflow-x-auto pb-4 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 snap-x snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: 'thin' }}
      >
        {section.photos.slice(0, 18).map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onSelect(i)}
            className="group relative shrink-0 snap-start rounded-xl overflow-hidden ring-1 ring-white/5 hover:ring-accent-saffron/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-saffron"
            style={{
              width: 'clamp(180px, 28vw, 340px)',
              aspectRatio: photo.aspectRatio < 1 ? '3 / 4' : '4 / 3',
            }}
            aria-label={photo.caption || 'Open photo'}
          >
            <img
              src={photo.thumbUrl}
              alt={photo.caption || ''}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            />
            {photo.caption && (
              <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-ink-950/90 to-transparent pointer-events-none">
                <div className="text-sm text-ink-50 line-clamp-1">{photo.caption}</div>
              </div>
            )}
          </button>
        ))}
      </div>
    </motion.div>
  );
}
