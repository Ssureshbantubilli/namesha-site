// ============================================================
// Photo utilities: timeline grouping, filtering, smart sections
// ============================================================

import type { Photo, TimelineGroup, Section } from '@/types';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Group photos by year, then by month. Newest first.
 */
export function groupByTimeline(photos: Photo[]): TimelineGroup[] {
  const byYear = new Map<number, Map<number, Photo[]>>();

  for (const p of photos) {
    if (!p.takenAt) continue;
    const d = new Date(p.takenAt);
    if (Number.isNaN(d.getTime())) continue;
    const y = d.getFullYear();
    const m = d.getMonth();

    if (!byYear.has(y)) byYear.set(y, new Map());
    const months = byYear.get(y)!;
    if (!months.has(m)) months.set(m, []);
    months.get(m)!.push(p);
  }

  const years = [...byYear.keys()].sort((a, b) => b - a);

  return years.map((year) => {
    const months = byYear.get(year)!;
    const monthEntries = [...months.entries()]
      .sort(([a], [b]) => b - a)
      .map(([month, photos]) => ({
        month,
        label: `${MONTH_NAMES[month]} ${year}`,
        photos: photos.sort(
          (a, b) => new Date(b.takenAt!).getTime() - new Date(a.takenAt!).getTime(),
        ),
      }));
    return { year, months: monthEntries };
  });
}

/**
 * Case-insensitive keyword match against caption, location, people, album title.
 */
function photoMatches(p: Photo, keyword: string): boolean {
  const k = keyword.toLowerCase();
  if (p.caption?.toLowerCase().includes(k)) return true;
  if (p.location?.toLowerCase().includes(k)) return true;
  if (p.albumTitle?.toLowerCase().includes(k)) return true;
  if (p.people?.some((person) => person.toLowerCase().includes(k))) return true;
  return false;
}

/**
 * Build the three smart sections the product spec calls for.
 * Empty sections are dropped.
 */
export function buildSmartSections(photos: Photo[]): Section[] {
  const puneMemories = photos.filter((p) => photoMatches(p, 'pune'));

  const familyKeywords = ['family', 'nagasireesha', 'sireesha'];
  const familyMoments = photos.filter(
    (p) =>
      familyKeywords.some((k) => photoMatches(p, k)) ||
      (p.people && p.people.length >= 2),
  );

  const namishMoments = photos.filter((p) => photoMatches(p, 'namish'));

  // Newest first within each section
  const sortDesc = (a: Photo, b: Photo) =>
    new Date(b.takenAt || 0).getTime() - new Date(a.takenAt || 0).getTime();

  const sections: Section[] = [];

  if (puneMemories.length) {
    sections.push({
      id: 'pune',
      title: 'Pune, in the quiet hours',
      subtitle: 'The city we call home — its monsoons, its mornings, its light.',
      photos: puneMemories.sort(sortDesc),
    });
  }

  if (familyMoments.length) {
    sections.push({
      id: 'family',
      title: 'The three of us',
      subtitle: 'Suresh, Nagasireesha, Namish — and the small ordinary days.',
      photos: familyMoments.sort(sortDesc),
    });
  }

  if (namishMoments.length) {
    sections.push({
      id: 'namish',
      title: 'Namish, growing up',
      subtitle: 'One frame at a time — because blink and it is a whole year gone.',
      photos: namishMoments.sort(sortDesc),
    });
  }

  return sections;
}

/**
 * Distribute photos across N columns for a masonry layout,
 * choosing the shortest column each time.
 */
export function distributeColumns(photos: Photo[], columnCount: number): Photo[][] {
  const cols: Photo[][] = Array.from({ length: columnCount }, () => []);
  const heights = new Array(columnCount).fill(0);

  for (const p of photos) {
    // Height as fraction of unit column width
    const h = 1 / (p.aspectRatio || 1);
    let shortest = 0;
    for (let i = 1; i < columnCount; i++) {
      if (heights[i] < heights[shortest]) shortest = i;
    }
    cols[shortest].push(p);
    heights[shortest] += h;
  }

  return cols;
}

/**
 * Format a relative date label — "2 days ago", "March 2024".
 */
export function formatTakenAt(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = Date.now();
  const diff = now - d.getTime();
  const day = 24 * 60 * 60 * 1000;

  if (diff < 2 * day) return 'Today';
  if (diff < 7 * day) return `${Math.floor(diff / day)} days ago`;
  if (diff < 30 * day) return `${Math.floor(diff / (7 * day))} weeks ago`;

  return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}
