import type { RawTab } from './library.ts';

const TABS_KEY = 'cmp.tabs.v2';
const SYNC_KEY = 'cmp.lastSync.v2';
const HISTORY_KEY = 'cmp.history.v1';
const HISTORY_MAX = 20;

// localStorage can throw (private mode, quota). Treat storage as best effort.
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

export function loadCachedTabs(): RawTab[] | null {
  const raw = read(TABS_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as RawTab[]; } catch { return null; }
}
export function saveTabs(tabs: RawTab[], when = Date.now()) {
  write(TABS_KEY, JSON.stringify(tabs));
  write(SYNC_KEY, String(when));
}
export const lastSynced = (): number | null => {
  const v = Number(read(SYNC_KEY));
  return v ? v : null;
};

export function loadHistory(): string[] {
  try { return JSON.parse(read(HISTORY_KEY) ?? '[]') as string[]; } catch { return []; }
}
export function pushHistory(id: string): string[] {
  const next = [id, ...loadHistory().filter(x => x !== id)].slice(0, HISTORY_MAX);
  write(HISTORY_KEY, JSON.stringify(next));
  return next;
}
export function clearHistory() { write(HISTORY_KEY, '[]'); }
