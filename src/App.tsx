import { useCallback, useState } from 'react';
import type { Photo } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { usePhotos } from '@/hooks/usePhotos';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { MasonryGrid } from '@/components/MasonryGrid';
import { SectionHeader } from '@/components/SectionHeader';
import { Timeline } from '@/components/Timeline';
import { SmartSections } from '@/components/SmartSections';
import { ProfileSection } from '@/components/ProfileSection';
import { Footer } from '@/components/Footer';
import { Lightbox } from '@/components/Lightbox';
import { LoadingOverlay, ErrorBanner } from '@/components/Status';

const OWNER_NAME = import.meta.env.VITE_APP_OWNER || 'Suresh Bantubilli';

interface LightboxState {
  photos: Photo[];
  index: number;
  autoplay: boolean;
}

export default function App() {
  const { auth, loading: authLoading, error: authError, configured, signIn, signOut } = useAuth();
  const { photos, loading: photosLoading, error: photosError, isDemo } = usePhotos(auth.accessToken);

  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [dismissedError, setDismissedError] = useState(false);

  const openLightbox = useCallback((index: number, source: Photo[], autoplay = false) => {
    setLightbox({ photos: source, index, autoplay });
  }, []);

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const navigate = useCallback(
    (index: number) => setLightbox((l) => (l ? { ...l, index } : l)),
    [],
  );

  const playSlideshow = useCallback((source: Photo[]) => {
    if (!source.length) return;
    setLightbox({ photos: source, index: 0, autoplay: true });
  }, []);

  const currentError = !dismissedError ? photosError || authError : null;

  return (
    <div className="relative min-h-screen">
      <Navbar
        auth={auth}
        authLoading={authLoading}
        authConfigured={configured}
        onSignIn={signIn}
        onSignOut={signOut}
      />

      <main>
        <Hero photos={photos} ownerName={OWNER_NAME} isDemo={isDemo} />

        {/* All photos */}
        <section id="gallery" className="py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-6 mb-10 flex-wrap">
              <SectionHeader
                eyebrow="Gallery"
                title={isDemo ? 'A sample of moments' : 'Everything, in one place'}
                subtitle={
                  isDemo
                    ? 'Connect Google Photos to see your own library here. Until then, enjoy this sample.'
                    : 'Your library, pulled straight from Google Photos.'
                }
              />
              {photos.length > 0 && (
                <button
                  type="button"
                  onClick={() => playSlideshow(photos)}
                  className="inline-flex items-center gap-2 text-sm px-5 py-2.5 rounded-full bg-accent-saffron text-ink-950 font-medium shadow-lg shadow-accent-saffron/20 hover:bg-accent-saffron/90 transition-colors"
                >
                  ▶ Play all
                </button>
              )}
            </div>

            <div className="mt-10">
              <MasonryGrid
                photos={photos}
                onSelect={(i, src) => openLightbox(i, src)}
              />
            </div>
          </div>
        </section>

        <SmartSections
          photos={photos}
          onSelect={(i, src) => openLightbox(i, src)}
          onPlaySlideshow={playSlideshow}
        />

        <Timeline
          photos={photos}
          onSelect={(i, src) => openLightbox(i, src)}
        />

        <ProfileSection />
      </main>

      <Footer ownerName={OWNER_NAME} />

      {/* Overlays */}
      {lightbox && (
        <Lightbox
          photos={lightbox.photos}
          index={lightbox.index}
          autoplay={lightbox.autoplay}
          onClose={closeLightbox}
          onNavigate={navigate}
        />
      )}

      <LoadingOverlay
        show={photosLoading || authLoading}
        label={authLoading ? 'Connecting to Google…' : 'Loading your photos…'}
      />

      <ErrorBanner
        error={currentError}
        onDismiss={() => setDismissedError(true)}
      />
    </div>
  );
}
