export interface Camelot { n: number; letter: 'A' | 'B' }

export function parseCamelot(s: string | undefined): Camelot | null {
  const m = /^\s*(1[0-2]|[1-9])\s*([AaBb])\s*$/.exec(s ?? '');
  return m ? { n: Number(m[1]), letter: m[2].toUpperCase() as 'A' | 'B' } : null;
}

export const formatCamelot = (c: Camelot) => `${c.n}${c.letter}`;

const ring = (a: number, b: number) => {
  const d = Math.abs(a - b) % 12;
  return Math.min(d, 12 - d);
};

export type KeyRelation = 'same' | 'adjacent' | 'relative' | 'plus2' | 'far';

export function keyRelation(a: Camelot, b: Camelot): KeyRelation {
  const d = ring(a.n, b.n);
  if (a.letter === b.letter) {
    if (d === 0) return 'same';
    if (d === 1) return 'adjacent';
    if (d === 2) return 'plus2';
    return 'far';
  }
  return d === 0 ? 'relative' : 'far';
}

export const KEY_SCORE: Record<KeyRelation, number> = {
  same: 1,
  adjacent: 0.85,
  relative: 0.85,
  plus2: 0.5,
  far: 0,
};
