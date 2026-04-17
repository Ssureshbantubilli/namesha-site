// ============================================================
// Core domain types
// ============================================================

export interface Photo {
  id: string;
  url: string;              // full-size URL
  thumbUrl: string;         // small URL for grid
  width: number;
  height: number;
  aspectRatio: number;      // w/h
  takenAt?: string;         // ISO date
  caption?: string;
  location?: string;
  people?: string[];        // detected / inferred
  source: PhotoSource;
  albumId?: string;
  albumTitle?: string;
}

export type PhotoSource = 'google' | 'facebook' | 'local' | 'demo';

export interface Album {
  id: string;
  title: string;
  coverUrl?: string;
  mediaCount: number;
  source: PhotoSource;
}

export interface Section {
  id: string;
  title: string;
  subtitle?: string;
  photos: Photo[];
}

export interface TimelineGroup {
  year: number;
  months: {
    month: number;       // 0-11
    label: string;       // "January 2024"
    photos: Photo[];
  }[];
}

// Auth
export interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  expiresAt: number | null;
  provider: 'google' | null;
  profile?: {
    name?: string;
    email?: string;
    picture?: string;
  };
}

// API responses (Google Photos)
export interface GoogleMediaItem {
  id: string;
  baseUrl: string;
  mimeType: string;
  filename: string;
  mediaMetadata: {
    creationTime: string;
    width: string;
    height: string;
    photo?: { cameraMake?: string; cameraModel?: string };
  };
  description?: string;
  productUrl?: string;
}

export interface GoogleAlbum {
  id: string;
  title: string;
  mediaItemsCount: string;
  coverPhotoBaseUrl?: string;
  productUrl?: string;
}
