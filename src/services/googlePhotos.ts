// ============================================================
// Google Photos Library API client
// ============================================================
// All calls are made directly from the browser with a Bearer token.
// Results are cached in-memory + sessionStorage for the session lifetime.
// ============================================================

import type {
  GoogleAlbum,
  GoogleMediaItem,
  Photo,
  Album,
} from '@/types';

const API_BASE = 'https://photoslibrary.googleapis.com/v1';
const CACHE_KEY = 'sfm_photos_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface CacheEntry<T> {
  at: number;
  data: T;
}

function readCache<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(`${CACHE_KEY}:${key}`);
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - entry.at > CACHE_TTL_MS) return null;
    return entry.data;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T) {
  try {
    const entry: CacheEntry<T> = { at: Date.now(), data };
    sessionStorage.setItem(`${CACHE_KEY}:${key}`, JSON.stringify(entry));
  } catch {
    /* quota exceeded — ignore */
  }
}

async function api<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Photos API error (${res.status}): ${text}`);
  }
  return res.json() as Promise<T>;
}

// -------------------- Mappers --------------------

/**
 * Google Photos baseUrl supports parameters for size:
 *   =w1024-h1024    → fit within box
 *   =w400-h400-c    → crop
 * See: https://developers.google.com/photos/library/guides/access-media-items
 */
function sizedUrl(baseUrl: string, width: number, height?: number, crop = false): string {
  const h = height ?? width;
  return `${baseUrl}=w${width}-h${h}${crop ? '-c' : ''}`;
}

function mapMediaItem(m: GoogleMediaItem): Photo {
  const width = parseInt(m.mediaMetadata.width, 10) || 1200;
  const height = parseInt(m.mediaMetadata.height, 10) || 800;
  return {
    id: m.id,
    url: sizedUrl(m.baseUrl, 2048),
    thumbUrl: sizedUrl(m.baseUrl, 600),
    width,
    height,
    aspectRatio: width / height,
    takenAt: m.mediaMetadata.creationTime,
    caption: m.description,
    source: 'google',
  };
}

function mapAlbum(a: GoogleAlbum): Album {
  return {
    id: a.id,
    title: a.title || 'Untitled Album',
    coverUrl: a.coverPhotoBaseUrl ? sizedUrl(a.coverPhotoBaseUrl, 800, 800, true) : undefined,
    mediaCount: parseInt(a.mediaItemsCount || '0', 10),
    source: 'google',
  };
}

// -------------------- Public API --------------------

export async function listAlbums(token: string): Promise<Album[]> {
  const cached = readCache<Album[]>('albums');
  if (cached) return cached;

  const all: GoogleAlbum[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({ pageSize: '50' });
    if (pageToken) params.set('pageToken', pageToken);
    const data = await api<{ albums?: GoogleAlbum[]; nextPageToken?: string }>(
      `/albums?${params}`,
      token,
    );
    if (data.albums) all.push(...data.albums);
    pageToken = data.nextPageToken;
  } while (pageToken && all.length < 200);

  const mapped = all.map(mapAlbum);
  writeCache('albums', mapped);
  return mapped;
}

export async function listRecentPhotos(token: string, max = 300): Promise<Photo[]> {
  const cached = readCache<Photo[]>(`recent:${max}`);
  if (cached) return cached;

  const all: GoogleMediaItem[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({ pageSize: '100' });
    if (pageToken) params.set('pageToken', pageToken);
    const data = await api<{ mediaItems?: GoogleMediaItem[]; nextPageToken?: string }>(
      `/mediaItems?${params}`,
      token,
    );
    if (data.mediaItems) all.push(...data.mediaItems);
    pageToken = data.nextPageToken;
  } while (pageToken && all.length < max);

  const mapped = all
    .filter((m) => m.mimeType?.startsWith('image/'))
    .slice(0, max)
    .map(mapMediaItem);
  writeCache(`recent:${max}`, mapped);
  return mapped;
}

export async function listAlbumPhotos(token: string, albumId: string): Promise<Photo[]> {
  const cached = readCache<Photo[]>(`album:${albumId}`);
  if (cached) return cached;

  const all: GoogleMediaItem[] = [];
  let pageToken: string | undefined;

  do {
    const body: Record<string, unknown> = { albumId, pageSize: 100 };
    if (pageToken) body.pageToken = pageToken;
    const data = await api<{ mediaItems?: GoogleMediaItem[]; nextPageToken?: string }>(
      `/mediaItems:search`,
      token,
      { method: 'POST', body: JSON.stringify(body) },
    );
    if (data.mediaItems) all.push(...data.mediaItems);
    pageToken = data.nextPageToken;
  } while (pageToken && all.length < 500);

  const mapped = all
    .filter((m) => m.mimeType?.startsWith('image/'))
    .map(mapMediaItem);
  writeCache(`album:${albumId}`, mapped);
  return mapped;
}

/**
 * Best-effort "smart" fetch: pull recent + scan album titles for keyword matches.
 * Google Photos API does NOT support text search or people search for 3rd-party apps,
 * so we rely on album titles as the primary signal.
 */
export async function fetchWithContext(
  token: string,
  keywords: string[],
): Promise<{ photos: Photo[]; albums: Album[]; matchedAlbums: Album[] }> {
  const [albums, recent] = await Promise.all([
    listAlbums(token).catch(() => [] as Album[]),
    listRecentPhotos(token, 300).catch(() => [] as Photo[]),
  ]);

  const lowered = keywords.map((k) => k.toLowerCase());
  const matchedAlbums = albums.filter((a) =>
    lowered.some((k) => a.title.toLowerCase().includes(k)),
  );

  // Fetch photos from up to 3 matched albums
  const albumPhotoLists = await Promise.all(
    matchedAlbums.slice(0, 5).map((a) => listAlbumPhotos(token, a.id).catch(() => [])),
  );

  const tagged: Photo[] = [];
  matchedAlbums.forEach((a, i) => {
    const photos = albumPhotoLists[i] || [];
    photos.forEach((p) => tagged.push({ ...p, albumId: a.id, albumTitle: a.title }));
  });

  // Merge & dedupe
  const seen = new Set<string>();
  const merged = [...tagged, ...recent].filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });

  return { photos: merged, albums, matchedAlbums };
}
