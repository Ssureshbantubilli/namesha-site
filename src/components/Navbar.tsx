import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, LogIn, LogOut, Camera, Loader2 } from 'lucide-react';
import type { AuthState } from '@/types';
import { cn } from '@/utils/cn';

interface NavbarProps {
  auth: AuthState;
  authLoading: boolean;
  authConfigured: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const LINKS = [
  { href: '#gallery',  label: 'Gallery' },
  { href: '#timeline', label: 'Timeline' },
  { href: '#sections', label: 'Collections' },
  { href: '#about',    label: 'About' },
];

export function Navbar({ auth, authLoading, authConfigured, onSignIn, onSignOut }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 inset-x-0 z-40 transition-all duration-500',
          'pt-safe',
          scrolled ? 'py-2' : 'py-4',
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            className={cn(
              'flex items-center justify-between gap-4 rounded-2xl px-4 sm:px-6 py-3 transition-all duration-500',
              scrolled ? 'glass' : 'bg-transparent',
            )}
            aria-label="Primary"
          >
            {/* Logo */}
            <a href="#top" className="flex items-center gap-2.5 shrink-0 group">
              <div className="relative">
                <div className="absolute inset-0 bg-accent-saffron/40 blur-lg group-hover:blur-xl transition-all" />
                <Camera className="relative w-5 h-5 text-accent-saffron" />
              </div>
              <span className="font-display text-lg tracking-tight">
                Suresh <span className="text-ink-300">&amp;</span> Family
              </span>
            </a>

            {/* Desktop nav */}
            <ul className="hidden md:flex items-center gap-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="px-3 py-1.5 text-sm text-ink-200 hover:text-ink-50 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>

            {/* Auth button (desktop) */}
            <div className="hidden md:flex items-center gap-3">
              <AuthButton
                auth={auth}
                loading={authLoading}
                configured={authConfigured}
                onSignIn={onSignIn}
                onSignOut={onSignOut}
              />
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              className="md:hidden p-2 -m-2 rounded-lg text-ink-100"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 md:hidden pt-safe"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="absolute inset-0 bg-ink-950/70 backdrop-blur-xl"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative mx-4 mt-20 rounded-2xl glass p-6"
            >
              <ul className="space-y-1">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className="block px-4 py-3 font-display text-xl tracking-tight rounded-lg hover:bg-white/5"
                      onClick={() => setMenuOpen(false)}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="hairline my-5" />
              <AuthButton
                auth={auth}
                loading={authLoading}
                configured={authConfigured}
                onSignIn={onSignIn}
                onSignOut={onSignOut}
                full
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function AuthButton({
  auth,
  loading,
  configured,
  onSignIn,
  onSignOut,
  full,
}: {
  auth: AuthState;
  loading: boolean;
  configured: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  full?: boolean;
}) {
  if (!configured) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-2 text-xs font-mono text-ink-300 border border-ink-600 rounded-full px-3 py-1.5',
          full && 'w-full justify-center py-3',
        )}
        title="Set VITE_GOOGLE_CLIENT_ID in .env.local"
      >
        Demo mode
      </span>
    );
  }

  if (auth.isAuthenticated) {
    return (
      <div className={cn('flex items-center gap-3', full && 'flex-col w-full')}>
        {auth.profile?.picture && (
          <img
            src={auth.profile.picture}
            alt={auth.profile.name || 'Account'}
            className="w-8 h-8 rounded-full ring-1 ring-accent-saffron/30"
            referrerPolicy="no-referrer"
          />
        )}
        <button
          type="button"
          onClick={onSignOut}
          className={cn(
            'inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full',
            'bg-white/5 hover:bg-white/10 border border-ink-600 text-ink-100',
            'transition-colors',
            full && 'w-full justify-center py-3',
          )}
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onSignIn}
      disabled={loading}
      className={cn(
        'inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full font-medium',
        'bg-accent-saffron text-ink-950 hover:bg-accent-saffron/90',
        'disabled:opacity-60 transition-all shadow-lg shadow-accent-saffron/20',
        full && 'w-full justify-center py-3',
      )}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
      Connect Google Photos
    </button>
  );
}
