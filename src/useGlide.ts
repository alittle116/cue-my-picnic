import { useEffect, useRef, useState } from 'react';
import type { Camelot } from './lib/camelot.ts';

// Timings in one place so they are easy to tune by feel.
export const GLIDE_MS = 280;

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (p: number) => 1 - Math.pow(1 - p, 3); // ease out

// Tweens a number toward its target so an LED can sweep along a dial.
// If the target changes mid-glide, it continues from where it currently is.
export function useGlide(target: number, ms = GLIDE_MS): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (reduced() || current.current === target) {
      current.current = target;
      setValue(target);
      return;
    }
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      current.current = from + (target - from) * ease(p);
      setValue(current.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

// Moves the lit key around the wheel by the shortest way. The ring (A or B) switches halfway.
export function useKeyGlide(c: Camelot, ms = GLIDE_MS): Camelot {
  const [shown, setShown] = useState<Camelot>(c);
  const prev = useRef<Camelot>(c);
  useEffect(() => {
    const from = prev.current;
    prev.current = c;
    if (reduced() || (from.n === c.n && from.letter === c.letter)) {
      setShown(c);
      return;
    }
    const d = ((((c.n - from.n + 5) % 12) + 12) % 12) - 5; // shortest signed step, -5 to 6
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const e = ease(p);
      const n = ((((Math.round(from.n + d * e) - 1) % 12) + 12) % 12) + 1;
      setShown(p >= 1 ? c : { n, letter: e < 0.5 ? from.letter : c.letter });
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [c.n, c.letter, ms]); // eslint-disable-line react-hooks/exhaustive-deps
  return shown;
}
