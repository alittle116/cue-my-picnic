import { useCallback, useEffect, useMemo, useState } from 'react';
import { GENRE_TABS, NEW_TAB, csvUrl } from './lib/config.ts';
import { buildLibrary, fetchTabs, type RawTab, type Song } from './lib/library.ts';
import { lastSynced, loadCachedTabs, saveTabs } from './lib/storage.ts';

export type SyncState = 'idle' | 'syncing' | 'failed';

export function useLibrary() {
  const [tabs, setTabs] = useState<RawTab[] | null>(() => loadCachedTabs());
  const [synced, setSynced] = useState<number | null>(() => lastSynced());
  const [state, setState] = useState<SyncState>('idle');

  const sync = useCallback(async () => {
    setState('syncing');
    try {
      const fresh = await fetchTabs([NEW_TAB, ...GENRE_TABS], csvUrl);
      saveTabs(fresh);
      setTabs(fresh);
      setSynced(Date.now());
      setState('idle');
    } catch {
      setState('failed');
    }
  }, []);

  // First launch has no cache, so sync straight away.
  useEffect(() => { if (!tabs) void sync(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const library: Song[] = useMemo(() => (tabs ? buildLibrary(tabs) : []), [tabs]);
  const byId = useMemo(() => new Map(library.map(s => [s.id, s])), [library]);
  return { library, byId, synced, state, sync, hasData: !!tabs };
}
