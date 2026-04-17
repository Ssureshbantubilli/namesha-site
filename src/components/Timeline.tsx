import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Photo } from '@/types';
import { groupByTimeline } from '@/utils/photos';
import { MasonryGrid } from './MasonryGrid';
import { SectionHeader } from './SectionHeader';

interface TimelineProps {
  photos: Photo[];
  onSelect: (index: number, source: Photo[]) => void;
}

export function Timeline({ photos, onSelect }: TimelineProps) {
  const groups = useMemo(() => groupByTimeline(photos), [photos]);

  if (!groups.length) {
    return (
      <div className="text-center text-ink-300 py-16 font-mono text-sm">
        No dated photos to show on the timeline.
      </div>
    );
  }

  return (
    <section id="timeline" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Timeline"
          title="Year by year, month by month"
          subtitle="The long way through — scroll back as far as the archive goes."
        />

        <div className="mt-16 space-y-24">
          {groups.map((group) => (
            <motion.div
              key={group.year}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {/* Sticky year */}
              <div className="sticky top-20 z-20 pointer-events-none mb-10">
                <div className="inline-block glass-subtle rounded-full px-5 py-2">
                  <span className="font-display text-2xl sm:text-3xl italic text-accent-saffron">
                    {group.year}
                  </span>
                </div>
              </div>

              <div className="space-y-16">
                {group.months.map((m) => (
                  <div key={`${group.year}-${m.month}`}>
                    <h3 className="eyebrow mb-5">{m.label}</h3>
                    <MasonryGrid
                      photos={m.photos}
                      onSelect={(idx) => {
                        // Find index of m.photos[idx] in the original photos array
                        const photo = m.photos[idx];
                        const all = photos;
                        const globalIdx = all.findIndex((p) => p.id === photo.id);
                        onSelect(globalIdx >= 0 ? globalIdx : 0, all);
                      }}
                      gap={8}
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
