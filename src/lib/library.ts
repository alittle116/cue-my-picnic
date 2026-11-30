import { parseCsv } from './csv.ts';
import { parseCamelot, type Camelot } from './camelot.ts';
import { NEW_TAB } from './config.ts';

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  time: string;
  bpm: number | null;
  camelot: Camelot | null;
  genres: string[]; // tab names, in sheet order. Never includes the New tab.
  isNew: boolean; // appears in the New tab
}

const norm = (s: string) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

// Read by content, not header names: headers in the sheet have been unreliable
// (the BPM column is titled after a song, Modern Soul swaps Key and BPM).
// Fixed positions: 0 song, 1 artist, 3 album, 4 time. BPM and Camelot sit in columns 2, 5 or 6.
export function parseTab(genre: string, csv: string): Omit<Song, 'id' | 'genres' | 'isNew'>[] {
  const rows = parseCsv(csv).slice(1); // first row is the header
  const out: Omit<Song, 'id' | 'genres' | 'isNew'>[] = [];
  for (const r of rows) {
    const title = (r[0] ?? '').trim();
    if (!title) continue;
    let bpm: number | null = null;
    let camelot: Camelot | null = null;
    for (const i of [2, 5, 6]) {
      const v = (r[i] ?? '').trim();
      const c = parseCamelot(v);
      if (c) camelot = camelot ?? c;
      else if (/^\d{2,3}(\.\d+)?$/.test(v) && bpm === null) bpm = Number(v);
    }
    out.push({
      title,
      artist: (r[1] ?? '').trim(),
      album: (r[3] ?? '').trim(),
      time: (r[4] ?? '').trim(),
      bpm,
      camelot,
    });
  }
  return out;
}

// Merge tabs into one song list. A song in several tabs is one song with several genres.
export function buildLibrary(tabs: { genre: string; csv: string }[]): Song[] {
  const byId = new Map<string, Song>();
  for (const { genre, csv } of tabs) {
    for (const s of parseTab(genre, csv)) {
      const id = `${norm(s.title)}|${norm(s.artist)}`;
      const isNewTab = genre === NEW_TAB;
      const existing = byId.get(id);
      if (existing) {
        if (isNewTab) existing.isNew = true;
        else if (!existing.genres.includes(genre)) existing.genres.push(genre);
        existing.bpm ??= s.bpm;
        existing.camelot ??= s.camelot;
        if (!existing.album) existing.album = s.album;
      } else byId.set(id, { ...s, id, genres: isNewTab ? [] : [genre], isNew: isNewTab });
    }
  }
  return [...byId.values()];
}

export interface RawTab { genre: string; csv: string }

export async function fetchTabs(
  tabs: string[],
  url: (tab: string) => string,
  fetchFn: typeof fetch = fetch,
): Promise<RawTab[]> {
  return Promise.all(
    tabs.map(async genre => {
      const res = await fetchFn(url(genre));
      if (!res.ok) throw new Error(`Could not load tab "${genre}" (${res.status})`);
      return { genre, csv: await res.text() };
    }),
  );
}
