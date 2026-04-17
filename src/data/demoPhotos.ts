// ============================================================
// Demo data
// ============================================================
// Shown when a visitor is not signed in or Google OAuth is not set up.
// Uses Unsplash Source URLs — these are free and don't require an API key.
// The site owner should replace this with real Google Photos once connected.
// ============================================================

import type { Photo } from '@/types';

interface DemoSeed {
  id: string;
  w: number;
  h: number;
  caption: string;
  location?: string;
  people: string[];
  daysAgo: number;
}

// Curated Unsplash photo IDs that evoke Pune / family / India moments.
// (Neutral scenic/lifestyle — no recognisable real individuals.)
const SEEDS: DemoSeed[] = [
  // Pune cityscapes & monsoon
  { id: 'HVrYR5g0lrU', w: 1600, h: 1067, caption: 'Monsoon evening, Aundh',         location: 'Pune', people: ['Suresh'],                            daysAgo: 12 },
  { id: 'u0bLqeOkiHU', w: 1600, h: 2000, caption: 'Sinhagad trek at sunrise',       location: 'Pune', people: ['Suresh', 'Namish'],                  daysAgo: 40 },
  { id: 'RnCPiXixooY', w: 1600, h: 1067, caption: 'Koregaon Park, weekend lunch',   location: 'Pune', people: ['Suresh', 'Nagasireesha', 'Namish'],   daysAgo: 70 },
  { id: '4hMET7vYTAQ', w: 1600, h: 2400, caption: 'Diwali at home',                 location: 'Pune', people: ['Nagasireesha', 'Namish'],             daysAgo: 180 },
  { id: 'T7K4aEPoGGk', w: 1600, h: 1067, caption: 'Sunday morning, Osho Park',      location: 'Pune', people: ['Namish'],                             daysAgo: 25 },
  { id: 'HhxjTJGQZLg', w: 1600, h: 1067, caption: 'Drive to Lonavala',              location: 'Pune', people: ['Suresh', 'Nagasireesha'],             daysAgo: 95 },

  // Family portraits (neutral lifestyle)
  { id: 'CMuGrM-Oc9U', w: 1600, h: 2400, caption: 'Namish, first day of school',                      people: ['Namish'],                            daysAgo: 220 },
  { id: 'R4y64WellRA', w: 1600, h: 1067, caption: 'Evening chai, balcony',          location: 'Pune', people: ['Suresh'],                            daysAgo: 55 },
  { id: 'mRMQwK513hY', w: 1600, h: 2000, caption: 'Birthday morning',                                 people: ['Nagasireesha'],                      daysAgo: 300 },
  { id: 'IGfIGP5ONV0', w: 1600, h: 1067, caption: 'Riding season begins',                             people: ['Suresh'],                            daysAgo: 160 },

  // Travel — Simhachalam / Vizag context
  { id: 'V1AfNBikVCM', w: 1600, h: 2000, caption: 'Simhachalam darshan',            location: 'Visakhapatnam', people: ['Suresh', 'Nagasireesha'],   daysAgo: 420 },
  { id: 'ToC_nOmRhlM', w: 1600, h: 1067, caption: 'RK Beach, family holiday',        location: 'Visakhapatnam', people: ['Suresh', 'Nagasireesha', 'Namish'], daysAgo: 430 },

  // Misc moments
  { id: 'A1p_oblL_qY', w: 1600, h: 1067, caption: 'Office walk, late shift',        location: 'Pune', people: ['Suresh'],                            daysAgo: 8 },
  { id: 'jZymEZB-Ukc', w: 1600, h: 2400, caption: 'Namish with his drawings',                         people: ['Namish'],                            daysAgo: 34 },
  { id: 'Ph7IVK0HEsA', w: 1600, h: 1067, caption: 'Weekend at Mapro',               location: 'Panchgani', people: ['Suresh', 'Nagasireesha', 'Namish'], daysAgo: 140 },
  { id: 'TAZoUmDqzXk', w: 1600, h: 1067, caption: 'Late night deploy window',       location: 'Pune', people: ['Suresh'],                            daysAgo: 3 },
  { id: 'yC-Yzbqy7PY', w: 1600, h: 2000, caption: 'Anniversary dinner',                               people: ['Suresh', 'Nagasireesha'],             daysAgo: 260 },
  { id: 'gypparOzxU0', w: 1600, h: 1067, caption: 'Sunday flower market',           location: 'Pune', people: ['Nagasireesha'],                      daysAgo: 19 },
  { id: 'x8ZStukFZ04', w: 1600, h: 2400, caption: 'Namish, new bike',                                 people: ['Namish'],                            daysAgo: 110 },
  { id: 'hHL08lF7Ikc', w: 1600, h: 1067, caption: 'Temple bells, Girija',           location: 'Pune', people: ['Nagasireesha'],                      daysAgo: 77 },
  { id: 'yJpjLD3c9bU', w: 1600, h: 2000, caption: 'Morning coffee ritual',                            people: ['Suresh'],                            daysAgo: 2 },
  { id: 'HbPHn49M_R0', w: 1600, h: 1067, caption: 'Monsoon, Mulshi dam',            location: 'Pune', people: ['Suresh', 'Nagasireesha'],             daysAgo: 62 },
  { id: 'bd9YTpJsXAo', w: 1600, h: 1067, caption: 'School picnic drop-off',                           people: ['Namish'],                            daysAgo: 48 },
  { id: 'IrrRkm8hgWI', w: 1600, h: 2000, caption: 'New year, new frame',                              people: ['Suresh', 'Nagasireesha', 'Namish'],   daysAgo: 365 },
];

function pick(seed: DemoSeed): Photo {
  // Unsplash Source direct photo URL:
  //   https://images.unsplash.com/photo-<id>?w=<w>&q=<q>&auto=format&fit=crop
  const full = `https://images.unsplash.com/photo-${seed.id}?w=2048&q=85&auto=format&fit=crop`;
  const thumb = `https://images.unsplash.com/photo-${seed.id}?w=600&q=70&auto=format&fit=crop`;
  const takenAt = new Date(Date.now() - seed.daysAgo * 24 * 60 * 60 * 1000).toISOString();
  return {
    id: `demo_${seed.id}`,
    url: full,
    thumbUrl: thumb,
    width: seed.w,
    height: seed.h,
    aspectRatio: seed.w / seed.h,
    takenAt,
    caption: seed.caption,
    location: seed.location,
    people: seed.people,
    source: 'demo',
  };
}

export const DEMO_PHOTOS: Photo[] = SEEDS.map(pick);
