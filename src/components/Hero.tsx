import { motion } from 'framer-motion';
import { ArrowDown, MapPin } from 'lucide-react';
import type { Photo } from '@/types';

interface HeroProps {
  photos: Photo[];
  ownerName: string;
  isDemo: boolean;
}

export function Hero({ photos, ownerName, isDemo }: HeroProps) {
  // Use 6 tall-ish photos for the collage backdrop
  const collage = photos
    .filter((p) => p.aspectRatio > 0.55 && p.aspectRatio < 1.3)
    .slice(0, 6);

  return (
    <section
      id="top"
      className="relative min-h-[100svh] flex items-end overflow-hidden pt-24"
      aria-label="Introduction"
    >
      {/* Collage background */}
      <div className="absolute inset-0 pointer-events-none">
        <CollageBackdrop photos={collage} />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/40 via-ink-950/60 to-ink-950" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 lg:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          <div className="eyebrow mb-6 flex items-center gap-3">
            <span className="inline-block w-8 h-px bg-accent-saffron" />
            A private gallery
            {isDemo && (
              <span className="ml-2 text-[0.6rem] tracking-wider text-ink-300 border border-ink-600 rounded-full px-2 py-0.5">
                DEMO
              </span>
            )}
          </div>

          <h1 className="display-xl mb-8 text-balance">
            <span className="block text-ink-50">Moments we almost</span>
            <span className="block italic font-light text-accent-saffron">forgot to keep.</span>
          </h1>

          <p className="text-lg sm:text-xl text-ink-200 max-w-2xl leading-relaxed text-pretty">
            A slow gallery of family days — Suresh, Nagasireesha and Namish — mostly in
            Pune, sometimes elsewhere. Shot on phones, pulled from Google Photos, kept
            here so we do not lose track of the years.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-ink-300">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent-saffron" />
              Pune, Maharashtra
            </div>
            <div className="hidden sm:block w-px h-4 bg-ink-600" />
            <div className="font-mono tracking-wider">
              Curated by {ownerName}
            </div>
          </div>

          <motion.a
            href="#gallery"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-12 sm:mt-16 inline-flex items-center gap-3 text-sm font-mono tracking-wider text-ink-200 hover:text-ink-50 group"
          >
            <span className="block w-10 h-px bg-ink-300 group-hover:bg-accent-saffron transition-colors" />
            SCROLL
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}

function CollageBackdrop({ photos }: { photos: Photo[] }) {
  // Positions for a loose asymmetric collage — % values relative to container.
  const positions = [
    { top: '8%',  left: '58%', w: '28%', rotate: '2deg',  z: 1, blur: '0px'   },
    { top: '2%',  left: '82%', w: '20%', rotate: '-3deg', z: 2, blur: '1px'   },
    { top: '28%', left: '68%', w: '22%', rotate: '4deg',  z: 1, blur: '0.5px' },
    { top: '48%', left: '55%', w: '24%', rotate: '-1deg', z: 2, blur: '0px'   },
    { top: '60%', left: '80%', w: '18%', rotate: '3deg',  z: 1, blur: '1.5px' },
    { top: '18%', left: '45%', w: '18%', rotate: '-2deg', z: 0, blur: '2px'   },
  ];

  return (
    <div className="absolute inset-0">
      {photos.map((p, i) => {
        const pos = positions[i % positions.length];
        return (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 0.85, scale: 1, y: 0 }}
            transition={{
              duration: 1.2,
              delay: i * 0.12,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="hidden md:block absolute rounded-2xl overflow-hidden shadow-2xl"
            style={{
              top: pos.top,
              left: pos.left,
              width: pos.w,
              transform: `rotate(${pos.rotate})`,
              zIndex: pos.z,
              filter: `blur(${pos.blur}) saturate(0.95)`,
            }}
          >
            <img
              src={p.thumbUrl}
              alt=""
              aria-hidden="true"
              loading="eager"
              className="w-full h-auto"
            />
          </motion.div>
        );
      })}

      {/* Mobile fallback — single large bg image */}
      {photos[0] && (
        <div className="md:hidden absolute inset-0 opacity-40">
          <img
            src={photos[0].thumbUrl}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
