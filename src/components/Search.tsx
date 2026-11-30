import { useEffect, useRef, useState } from 'react';
import type { Song } from '../lib/library.ts';
import { search } from '../lib/score.ts';

export function Search({
  library,
  recent,
  onPick,
  onBack,
  onClearHistory,
}: {
  library: Song[];
  recent: Song[];
  onPick: (song: Song) => void;
  onBack: () => void;
  onClearHistory: () => void;
}) {
  const [q, setQ] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const results = search(library, q);
  const list = q.trim() ? results : recent;

  return (
    <main className="screen search">
      <div className="search-bar">
        <input
          ref={ref}
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Song or artist"
          enterKeyHint="search"
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Search your library"
        />
        <button className="text-btn" onClick={onBack}>Cancel</button>
      </div>
      {!q.trim() && recent.length > 0 && (
        <div className="list-head"><span>Recently selected</span><button className="text-btn" onClick={onClearHistory}>Clear history</button></div>
      )}
      <ul className="tracks">
        {list.map(s => (
          <li key={s.id}>
            <button className="track" onClick={() => onPick(s)}>
              <span className="row-title">{s.title}</span>
              <span className="row-artist">{s.artist}</span>
            </button>
          </li>
        ))}
        {q.trim() && results.length === 0 && <li className="empty">Nothing in the library matches.</li>}
      </ul>
    </main>
  );
}
