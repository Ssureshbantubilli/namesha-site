// ============================================================
// Google OAuth 2.0 — PKCE flow (100% client-side, no backend)
// ============================================================
// Why PKCE? The implicit flow is deprecated for Google.
// PKCE lets SPAs do secure OAuth without a client_secret.
// All tokens are stored in sessionStorage (cleared on tab close).
// ============================================================

import type { AuthState } from '@/types';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

// Scope: read-only access to Google Photos library + basic profile.
// See https://developers.google.com/photos/library/guides/authentication-authorization
const SCOPES = [
  'https://www.googleapis.com/auth/photoslibrary.readonly',
  'openid',
  'email',
  'profile',
].join(' ');

const STORAGE_KEY = 'sfm_auth_v1';
const PKCE_KEY = 'sfm_pkce_verifier';
const STATE_KEY = 'sfm_oauth_state';

// -------------------- PKCE helpers --------------------

function base64UrlEncode(bytes: Uint8Array): string {
  let str = '';
  for (let i = 0; i < bytes.byteLength; i++) str += String.fromCharCode(bytes[i]);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sha256(input: string): Promise<ArrayBuffer> {
  const data = new TextEncoder().encode(input);
  return crypto.subtle.digest('SHA-256', data);
}

function randomString(length = 64): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

async function createChallenge(verifier: string): Promise<string> {
  const digest = await sha256(verifier);
  return base64UrlEncode(new Uint8Array(digest));
}

// -------------------- Storage helpers --------------------

export function getStoredAuth(): AuthState {
  const empty: AuthState = {
    isAuthenticated: false,
    accessToken: null,
    expiresAt: null,
    provider: null,
  };
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as AuthState;
    // Expiry check
    if (parsed.expiresAt && parsed.expiresAt < Date.now()) {
      sessionStorage.removeItem(STORAGE_KEY);
      return empty;
    }
    return parsed;
  } catch {
    return empty;
  }
}

function storeAuth(state: AuthState) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function signOut() {
  sessionStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(PKCE_KEY);
  sessionStorage.removeItem(STATE_KEY);
}

export function isConfigured(): boolean {
  return Boolean(CLIENT_ID && CLIENT_ID !== 'your-client-id-here.apps.googleusercontent.com');
}

// -------------------- Flow --------------------

export async function startSignIn(): Promise<void> {
  if (!CLIENT_ID) {
    throw new Error(
      'Google Client ID is not set. Add VITE_GOOGLE_CLIENT_ID to your .env.local.',
    );
  }

  const verifier = randomString(64);
  const challenge = await createChallenge(verifier);
  const state = randomString(16);

  sessionStorage.setItem(PKCE_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);

  // Redirect URI must exactly match one registered in Google Cloud Console.
  const redirectUri = `${window.location.origin}${import.meta.env.BASE_URL}auth/callback`;

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: SCOPES,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
    access_type: 'online',
    include_granted_scopes: 'true',
    prompt: 'consent',
  });

  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

export async function handleRedirect(): Promise<AuthState | null> {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error) {
    throw new Error(`Google sign-in failed: ${error}`);
  }
  if (!code) return null;

  const savedState = sessionStorage.getItem(STATE_KEY);
  if (!state || state !== savedState) {
    throw new Error('OAuth state mismatch — possible CSRF. Please retry sign-in.');
  }

  const verifier = sessionStorage.getItem(PKCE_KEY);
  if (!verifier) throw new Error('Missing PKCE verifier. Please retry sign-in.');

  if (!CLIENT_ID) throw new Error('Missing VITE_GOOGLE_CLIENT_ID.');

  const redirectUri = `${window.location.origin}${import.meta.env.BASE_URL}auth/callback`;

  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    code,
    code_verifier: verifier,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Token exchange failed: ${text}`);
  }

  const data = (await res.json()) as {
    access_token: string;
    expires_in: number;
    id_token?: string;
  };

  // Decode ID token (no signature check — client-side only, for display)
  let profile: AuthState['profile'] = undefined;
  if (data.id_token) {
    try {
      const payload = JSON.parse(atob(data.id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      profile = {
        name: payload.name,
        email: payload.email,
        picture: payload.picture,
      };
    } catch {
      /* ignore */
    }
  }

  const next: AuthState = {
    isAuthenticated: true,
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000 - 30_000, // 30s safety margin
    provider: 'google',
    profile,
  };

  storeAuth(next);

  // Clean URL
  sessionStorage.removeItem(PKCE_KEY);
  sessionStorage.removeItem(STATE_KEY);

  return next;
}
