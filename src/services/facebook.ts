// ============================================================
// Facebook Graph API — optional integration
// ============================================================
// Requires a Facebook App with the "user_photos" permission.
// Uses Facebook JS SDK's implicit login (still supported for SPAs).
// If VITE_FACEBOOK_APP_ID is not set, this module is a no-op.
// ============================================================

import type { Photo } from '@/types';

const APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID as string | undefined;

declare global {
  interface Window {
    FB?: any;
    fbAsyncInit?: () => void;
  }
}

let sdkLoaded = false;

export function isFacebookConfigured(): boolean {
  return Boolean(APP_ID && APP_ID.length > 0);
}

export function loadFacebookSdk(): Promise<void> {
  if (!APP_ID) return Promise.reject(new Error('Facebook App ID not configured'));
  if (sdkLoaded && window.FB) return Promise.resolve();

  return new Promise((resolve, reject) => {
    window.fbAsyncInit = function () {
      window.FB.init({
        appId: APP_ID,
        cookie: false,
        xfbml: false,
        version: 'v19.0',
      });
      sdkLoaded = true;
      resolve();
    };

    const id = 'facebook-jssdk';
    if (document.getElementById(id)) return;
    const script = document.createElement('script');
    script.id = id;
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    script.onerror = () => reject(new Error('Failed to load Facebook SDK'));
    document.head.appendChild(script);
  });
}

export function signInWithFacebook(): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!window.FB) return reject(new Error('Facebook SDK not loaded'));
    window.FB.login(
      (response: any) => {
        if (response.authResponse?.accessToken) {
          resolve(response.authResponse.accessToken);
        } else {
          reject(new Error('Facebook login cancelled'));
        }
      },
      { scope: 'user_photos,public_profile' },
    );
  });
}

export async function fetchFacebookPhotos(token: string, limit = 100): Promise<Photo[]> {
  const url = new URL('https://graph.facebook.com/v19.0/me/photos');
  url.searchParams.set('type', 'uploaded');
  url.searchParams.set('fields', 'id,images,created_time,name,place');
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('access_token', token);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Facebook Graph API error: ${res.status}`);
  const data = await res.json();

  const items: Photo[] = (data.data || []).map((p: any) => {
    const images = p.images || [];
    const largest = images[0] || {};
    const smallest = images[images.length - 1] || largest;
    return {
      id: `fb_${p.id}`,
      url: largest.source,
      thumbUrl: smallest.source || largest.source,
      width: largest.width || 1024,
      height: largest.height || 768,
      aspectRatio: (largest.width || 1024) / (largest.height || 768),
      takenAt: p.created_time,
      caption: p.name,
      location: p.place?.name,
      source: 'facebook' as const,
    };
  });

  return items;
}
