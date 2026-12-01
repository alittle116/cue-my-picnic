import { useEffect, useState } from 'react';
import { FollowUpPanel } from './components/FollowUpPanel.tsx';
import { Launch } from './components/Launch.tsx';
import { Search } from './components/Search.tsx';
import { formatSynced } from './lib/format.ts';
import type { Song } from './lib/library.ts';
import { clearHistory, loadHistory, pushHistory } from './lib/storage.ts';
import { useLibrary } from './useLibrary.ts';

type View = 'open' | 'search';

export function App() {
  const { library, byId, synced, state, sync, hasData } = useLibrary();
  const [view, setView] = useState<View>('open');
  const [current, setCurrent] = useState<Song | null>(null);
  const [history, setHistory] = useState<string[]>(() => loadHistory());

  // Launch screen: show for at least a moment, and until the library is ready (or the first sync has failed).
  const [minShown, setMinShown] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMinShown(true), 900); return () => clearTimeout(t); }, []);
  const ready = minShown && (hasData || state === 'failed');
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setGone(true), 320); // matches the fade in styles.css
    return () => clearTimeout(t);
  }, [ready]);

  const select = (song: Song) => {
    setHistory(pushHistory(song.id));
    setCurrent(song);
  };
  const recent = history.map(id => byId.get(id)).filter((s): s is Song => !!s);

  const syncLabel = state === 'syncing' ? 'Syncing…' : state === 'failed' ? 'Sync failed' : formatSynced(synced);

  return (
    <>
      {!gone && <Launch leaving={ready} />}
      {view === 'search' ? (
        <Search
          library={library}
          recent={recent}
          onPick={select}
          onBack={() => { setCurrent(null); setView('open'); }}
          onClearHistory={() => { clearHistory(); setHistory([]); }}
        />
      ) : (
        <main className="screen open">
          <div className="open-main">
            <h1>What&rsquo;s spinning?</h1>
            <button className="key big" disabled={!hasData} onClick={() => setView('search')}>
              Find the record
            </button>
          </div>
          <footer className="sync">
            <span className="sync-text">
              <small><i className={`dot${state === 'syncing' ? ' blink' : ''}`} />SSP &ndash; Library</small>
              {syncLabel}
            </span>
            <button className="text-btn" disabled={state === 'syncing'} onClick={() => void sync()}>
              {state === 'failed' ? 'Try again' : 'Sync now'}
            </button>
          </footer>
          {!hasData && state === 'failed' && (
            <p className="note">Could not reach the library sheet. Check that it is shared with anyone who has the link.</p>
          )}
        </main>
      )}
      {current && (
        <FollowUpPanel
          current={current}
          library={library}
          onPick={select}
          onClose={() => setCurrent(null)}
        />
      )}
    </>
  );
}
