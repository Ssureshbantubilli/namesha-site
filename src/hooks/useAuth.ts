import { useCallback, useEffect, useState } from 'react';
import type { AuthState } from '@/types';
import {
  getStoredAuth,
  handleRedirect,
  isConfigured,
  signOut as googleSignOut,
  startSignIn,
} from '@/services/googleAuth';

export interface UseAuthResult {
  auth: AuthState;
  loading: boolean;
  error: string | null;
  configured: boolean;
  signIn: () => Promise<void>;
  signOut: () => void;
}

export function useAuth(): UseAuthResult {
  const [auth, setAuth] = useState<AuthState>(() => getStoredAuth());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // On mount: check for OAuth redirect (?code=…)
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('code') || url.searchParams.has('error')) {
      setLoading(true);
      handleRedirect()
        .then((result) => {
          if (result) setAuth(result);
          // Scrub query params — keep base URL clean
          const clean = new URL(window.location.href);
          clean.search = '';
          // Strip /auth/callback if it is in the path
          clean.pathname = clean.pathname.replace(/\/auth\/callback\/?$/, '/');
          window.history.replaceState({}, '', clean.toString());
        })
        .catch((err: Error) => {
          setError(err.message);
        })
        .finally(() => setLoading(false));
    }
  }, []);

  const signIn = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      await startSignIn();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(() => {
    googleSignOut();
    setAuth({
      isAuthenticated: false,
      accessToken: null,
      expiresAt: null,
      provider: null,
    });
  }, []);

  return {
    auth,
    loading,
    error,
    configured: isConfigured(),
    signIn,
    signOut,
  };
}
