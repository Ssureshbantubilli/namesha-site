import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, AlertCircle, X } from 'lucide-react';

export function LoadingOverlay({ show, label }: { show: boolean; label?: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 glass rounded-full px-5 py-2.5 flex items-center gap-3 pb-safe"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="w-4 h-4 animate-spin text-accent-saffron" />
          <span className="text-sm text-ink-100">{label || 'Loading…'}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ErrorBanner({
  error,
  onDismiss,
}: {
  error: string | null;
  onDismiss: () => void;
}) {
  return (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-24 left-1/2 -translate-x-1/2 z-30 glass rounded-xl px-4 py-3 max-w-md w-[90vw] border border-accent-rose/30"
          role="alert"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-accent-rose shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-ink-50">Something went wrong</div>
              <div className="text-xs text-ink-300 mt-1 break-words">{error}</div>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              className="p-1 -m-1 text-ink-300 hover:text-ink-50"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
