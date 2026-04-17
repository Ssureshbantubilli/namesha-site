import { useEffect } from 'react';

type KeyMap = Record<string, (e: KeyboardEvent) => void>;

export function useKeyboard(map: KeyMap, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const handler = map[e.key];
      if (handler) {
        handler(e);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [map, enabled]);
}
