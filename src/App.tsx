import { useState } from 'react';
import { FollowUpPanel } from './components/FollowUpPanel.tsx';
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

  const select = (song: Song) => {
    setHistory(pushHistory(song.id));
    setCurrent(song);
    setView('open');
  };
  const recent = history.map(id => byId.get(id)).filter((s): s is Song => !!s);

  const syncLabel = state === 'syncing' ? 'Syncing…' : state === 'failed' ? 'Sync failed' : formatSynced(synced);

  return (
    <>
      {view === 'search' ? (
        <Search
          library={library}
          recent={recent}
          onPick={select}
          onBack={() => setView('open')}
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
      {current && view === 'open' && (
        <FollowUpPanel
          key={current.id}
          current={current}
          library={library}
          onPick={select}
          onClose={() => setCurrent(null)}
        />
      )}
    </>
  );
}
