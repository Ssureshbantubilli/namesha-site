import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Play, Pause, MapPin, Calendar } from 'lucide-react';
import type { Photo } from '@/types';
import { useKeyboard } from '@/hooks/useKeyboard';
import { formatTakenAt } from '@/utils/photos';
import { cn } from '@/utils/cn';

interface LightboxProps {
  photos: Photo[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
  autoplay?: boolean;
}

const AUTOPLAY_INTERVAL = 4500;

export function Lightbox({
  photos,
  index,
  onClose,
  onNavigate,
  autoplay: startAutoplay = false,
}: LightboxProps) {
  const [autoplay, setAutoplay] = useState(startAutoplay);
  const [showChrome, setShowChrome] = useState(true);
  const chromeTimer = useRef<number | null>(null);

  const photo = photos[index];

  const prev = useCallback(() => {
    onNavigate((index - 1 + photos.length) % photos.length);
  }, [index, photos.length, onNavigate]);

  const next = useCallback(() => {
    onNavigate((index + 1) % photos.length);
  }, [index, photos.length, onNavigate]);

  // Keyboard nav
  useKeyboard(
    {
      Escape: () => onClose(),
      ArrowLeft: () => prev(),
      ArrowRight: () => next(),
      ' ': (e) => {
        e.preventDefault();
        setAutoplay((v) => !v);
      },
    },
    true,
  );

  // Autoplay
  useEffect(() => {
    if (!autoplay) return;
    const t = window.setInterval(next, AUTOPLAY_INTERVAL);
    return () => window.clearInterval(t);
  }, [autoplay, next]);

  // Hide chrome on inactivity
  const resetChromeTimer = useCallback(() => {
    setShowChrome(true);
    if (chromeTimer.current) window.clearTimeout(chromeTimer.current);
    chromeTimer.current = window.setTimeout(() => setShowChrome(false), 3000);
  }, []);

  useEffect(() => {
    resetChromeTimer();
    return () => {
      if (chromeTimer.current) window.clearTimeout(chromeTimer.current);
    };
  }, [index, resetChromeTimer]);

  // Lock body scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Preload neighbours
  useEffect(() => {
    const preload = (url: string) => {
      const img = new Image();
      img.src = url;
    };
    const n1 = photos[(index + 1) % photos.length];
    const n2 = photos[(index - 1 + photos.length) % photos.length];
    if (n1) preload(n1.url);
    if (n2) preload(n2.url);
  }, [index, photos]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = 80;
    if (info.offset.x > threshold) prev();
    else if (info.offset.x < -threshold) next();
    else if (info.offset.y > 120) onClose();
  };

  if (!photo) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 bg-ink-950/95 backdrop-blur-xl pt-safe pb-safe"
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption || 'Photo viewer'}
      onMouseMove={resetChromeTimer}
      onTouchStart={resetChromeTimer}
    >
      {/* Top chrome */}
      <AnimatePresence>
        {showChrome && (
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="absolute top-0 inset-x-0 z-10 p-4 sm:p-6 flex items-center justify-between gap-4"
          >
            <div className="text-sm font-mono tracking-wider text-ink-200">
              {index + 1} <span className="text-ink-500">/</span> {photos.length}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoplay((v) => !v)}
                className="p-2.5 rounded-full glass text-ink-50 hover:bg-white/10 transition-colors"
                aria-label={autoplay ? 'Pause slideshow' : 'Play slideshow'}
              >
                {autoplay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2.5 rounded-full glass text-ink-50 hover:bg-white/10 transition-colors"
                aria-label="Close viewer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main image area */}
      <div className="absolute inset-0 flex items-center justify-center px-4 sm:px-16">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            className="relative max-w-full max-h-full cursor-grab active:cursor-grabbing"
          >
            <img
              src={photo.url}
              alt={photo.caption || ''}
              draggable={false}
              className="max-w-full max-h-[85svh] object-contain rounded-lg shadow-2xl"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Side nav (desktop) */}
      <AnimatePresence>
        {showChrome && photos.length > 1 && (
          <>
            <motion.button
              type="button"
              onClick={prev}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full glass text-ink-50 hover:bg-white/10"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <motion.button
              type="button"
              onClick={next}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full glass text-ink-50 hover:bg-white/10"
              aria-label="Next photo"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </>
        )}
      </AnimatePresence>

      {/* Bottom chrome — caption */}
      <AnimatePresence>
        {showChrome && (photo.caption || photo.location || photo.takenAt) && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-0 inset-x-0 z-10 p-4 sm:p-6"
          >
            <div className={cn('glass rounded-xl px-4 sm:px-5 py-3 sm:py-4 max-w-3xl mx-auto')}>
              {photo.caption && (
                <div className="font-display text-lg sm:text-xl text-ink-50 text-balance">
                  {photo.caption}
                </div>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tracking-wider text-ink-300">
                {photo.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-accent-saffron" />
                    {photo.location}
                  </span>
                )}
                {photo.takenAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-accent-saffron" />
                    {formatTakenAt(photo.takenAt)}
                  </span>
                )}
                {photo.albumTitle && (
                  <span className="text-ink-400">· {photo.albumTitle}</span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
