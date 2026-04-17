import { useEffect, useState } from 'react';

/**
 * Pick column count based on viewport width.
 * Breakpoints match the spec:
 *   <640px  → 1
 *   <1024px → 2
 *   <1440px → 3–4
 *   ≥1440px → 5–6
 */
export function useColumnCount(): number {
  const [cols, setCols] = useState<number>(() => compute(window.innerWidth));

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCols(compute(window.innerWidth)));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
    };
  }, []);

  return cols;
}

function compute(w: number): number {
  if (w < 640) return 1;
  if (w < 1024) return 2;
  if (w < 1280) return 3;
  if (w < 1536) return 4;
  if (w < 1920) return 5;
  return 6;
}
