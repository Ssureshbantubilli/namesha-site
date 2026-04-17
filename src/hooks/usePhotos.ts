import { useEffect, useState } from 'react';
import type { Photo, Album } from '@/types';
import { fetchWithContext } from '@/services/googlePhotos';
import { DEMO_PHOTOS } from '@/data/demoPhotos';

const PEOPLE = (import.meta.env.VITE_PEOPLE || 'Suresh,Nagasireesha,Namish')
  .split(',')
  .map((s: string) => s.trim())
  .filter(Boolean);

const LOCATION = (import.meta.env.VITE_PRIMARY_LOCATION || 'Pune').trim();

export interface UsePhotosResult {
  photos: Photo[];
  albums: Album[];
  matchedAlbums: Album[];
  loading: boolean;
  error: string | null;
  isDemo: boolean;
  reload: () => void;
}

export function usePhotos(accessToken: string | null): UsePhotosResult {
  const [photos, setPhotos] = useState<Photo[]>(DEMO_PHOTOS);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [matchedAlbums, setMatchedAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!accessToken) {
      setPhotos(DEMO_PHOTOS);
      setAlbums([]);
      setMatchedAlbums([]);
      setIsDemo(true);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const keywords = [LOCATION, ...PEOPLE];

    fetchWithContext(accessToken, keywords)
      .then((result) => {
        if (cancelled) return;
        // If Google returns nothing, fall back to demo so the UI isn't empty
        if (!result.photos.length) {
          setPhotos(DEMO_PHOTOS);
          setIsDemo(true);
        } else {
          setPhotos(result.photos);
          setIsDemo(false);
        }
        setAlbums(result.albums);
        setMatchedAlbums(result.matchedAlbums);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message);
        setPhotos(DEMO_PHOTOS);
        setIsDemo(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, reloadKey]);

  return {
    photos,
    albums,
    matchedAlbums,
    loading,
    error,
    isDemo,
    reload: () => setReloadKey((k) => k + 1),
  };
}
