import { keyRelation, KEY_SCORE, type KeyRelation } from './camelot.ts';
import { PITCH_RANGE, WEIGHTS } from './config.ts';
import type { Song } from './library.ts';

export interface Scored {
  song: Song;
  score: number; // 0 to 100
  keyRelation: KeyRelation;
  bpmDelta: number; // percent change needed on the pitch fader, signed, after any half/double time
  tempoMode: 'normal' | 'half' | 'double';
  sharedGenres: string[];
  parts: { key: number; tempo: number; genre: number }; // each 0 to 1
}

// Closest way to line up b with a: as is, double time, or half time.
export function tempoMatch(a: number, b: number) {
  const options = [
    { mode: 'normal' as const, eff: b, penalty: 1 },
    { mode: 'double' as const, eff: b * 2, penalty: 0.9 },
    { mode: 'half' as const, eff: b / 2, penalty: 0.9 },
  ].map(o => ({ ...o, delta: (a - o.eff) / o.eff })); // change applied to b to reach a
  const best = options.reduce((m, o) => (Math.abs(o.delta) * (2 - o.penalty) < Math.abs(m.delta) * (2 - m.penalty) ? o : m));
  const d = Math.abs(best.delta);
  let t: number;
  if (d <= 0.02) t = 1;
  else if (d <= PITCH_RANGE) t = 1 - ((d - 0.02) / (PITCH_RANGE - 0.02)) * 0.4;
  else if (d <= 0.12) t = 0.6 * (1 - (d - PITCH_RANGE) / (0.12 - PITCH_RANGE));
  else t = 0;
  return { tempo: t * best.penalty, delta: best.delta * 100, mode: best.mode };
}

export function genreMatch(a: string[], b: string[]) {
  const shared = a.filter(g => b.includes(g));
  const denom = Math.min(a.length, b.length) || 1;
  return { shared, genre: shared.length / denom };
}

export function scorePair(current: Song, cand: Song): Scored | null {
  if (!current.bpm || !current.camelot || !cand.bpm || !cand.camelot) return null;
  const rel = keyRelation(current.camelot, cand.camelot);
  const key = KEY_SCORE[rel];
  const t = tempoMatch(current.bpm, cand.bpm);
  const g = genreMatch(current.genres, cand.genres);
  const score = 100 * (WEIGHTS.key * key + WEIGHTS.tempo * t.tempo + WEIGHTS.genre * g.genre);
  return {
    song: cand,
    score,
    keyRelation: rel,
    bpmDelta: t.delta,
    tempoMode: t.mode,
    sharedGenres: g.shared,
    parts: { key, tempo: t.tempo, genre: g.genre },
  };
}

// Ranked follow-ups. Songs with no BPM or Camelot code are hidden.
export function followUps(current: Song, library: Song[], limit = 30): Scored[] {
  const out: Scored[] = [];
  for (const s of library) {
    if (s.id === current.id) continue;
    const sc = scorePair(current, s);
    if (sc) out.push(sc);
  }
  out.sort(
    (x, y) =>
      y.score - x.score ||
      Math.abs(x.bpmDelta) - Math.abs(y.bpmDelta) ||
      x.song.title.localeCompare(y.song.title),
  );
  return out.slice(0, limit);
}

// Search by title or artist, ignoring case and accents.
export function search(library: Song[], q: string, limit = 20): Song[] {
  const n = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const terms = n(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return library
    .filter(s => {
      const hay = n(`${s.title} ${s.artist}`);
      return terms.every(t => hay.includes(t));
    })
    .slice(0, limit);
}
