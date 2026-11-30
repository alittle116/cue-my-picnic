import { useEffect, useMemo, useRef, useState } from 'react';
import { formatCamelot } from '../lib/camelot.ts';
import { matchColor, signed } from '../lib/format.ts';
import type { Song } from '../lib/library.ts';
import { followUps, type Scored } from '../lib/score.ts';
import { BpmDial, KeyWheel } from './Instruments.tsx';
import { ScoreRing } from './ScoreRing.tsx';

const KEY_LABEL = { same: 'Same key', adjacent: 'Adjacent', relative: 'A↔B', plus2: '+2', far: 'Distant' } as const;

function Row({ s, i, onPick }: { s: Scored; i: number; onPick: (song: Song) => void }) {
  const extra = s.song.genres.length - 1;
  return (
    <li>
      <button className="row" style={{ background: matchColor(s.score), '--i': i } as React.CSSProperties} onClick={() => onPick(s.song)}>
        <i className={`new-led${s.song.isNew ? ' on' : ''}`} role="img" aria-label={s.song.isNew ? 'In the New tab' : 'Not in the New tab'} />
        <ScoreRing score={s.score} />
        <span className="row-main fade" key={`m${s.song.id}`}>
          <span className="row-title">{s.song.title}</span>
          <span className="row-artist">{s.song.artist}</span>
          <span className="row-meta">
            {s.song.genres[0] ?? '\u00a0'}
            {extra > 0 ? ` +${extra}` : ''}
          </span>
        </span>
        <span className="row-side fade" key={`s${s.song.id}`} title={`${KEY_LABEL[s.keyRelation]}, ${signed(s.bpmDelta)}%`}>
          <b>{Math.round(s.song.bpm ?? 0)}</b>
          <span>{formatCamelot(s.song.camelot!)}</span>
        </span>
      </button>
    </li>
  );
}

export function FollowUpPanel({
  current,
  library,
  onPick,
  onClose,
}: {
  current: Song;
  library: Song[];
  onPick: (song: Song) => void;
  onClose: () => void;
}) {
  const [genre, setGenre] = useState<string | null>(null);
  const [drag, setDrag] = useState(0);
  const [condensed, setCondensed] = useState(false);
  const startY = useRef<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const all = useMemo(() => followUps(current, library, 200), [current, library]);
  const genres = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of all.slice(0, 60)) for (const g of s.song.genres) counts.set(g, (counts.get(g) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([g]) => g);
  }, [all]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const g of genres) m.set(g, all.slice(0, 60).filter(s => s.song.genres.includes(g)).length);
    return m;
  }, [all, genres]);
  // The panel stays mounted when you pick a follow-up, so reset the view for the new song.
  useEffect(() => {
    setGenre(null);
    setCondensed(false);
    scroller.current?.scrollTo({ top: 0 });
  }, [current.id]);
  const shown = (genre ? all.filter(s => s.song.genres.includes(genre)) : all).slice(0, 30);

  // Condense the header once the list has scrolled past the genre keys.
  // Two thresholds (hysteresis) so the layout change can't flip it back and forth.
  const onScroll = () => {
    const top = scroller.current?.scrollTop ?? 0;
    setCondensed(prev => (prev ? top > 8 : top > 80));
  };
  const pickGenre = (g: string | null) => {
    setGenre(g);
    scroller.current?.scrollTo({ top: 0 });
    setCondensed(false);
  };

  // Swipe down on the header to close. There is no close button by design.
  const down = (e: React.PointerEvent) => { startY.current = e.clientY; (e.target as Element).setPointerCapture?.(e.pointerId); };
  const move = (e: React.PointerEvent) => { if (startY.current !== null) setDrag(Math.max(0, e.clientY - startY.current)); };
  const up = () => {
    if (drag > 90) onClose();
    startY.current = null;
    setDrag(0);
  };

  return (
    <section className={`panel${condensed ? ' is-condensed' : ''}`} style={{ transform: `translateY(${drag}px)`, transition: startY.current === null ? undefined : 'none' }}>
      <header className="panel-top" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="head-full" aria-hidden={condensed}>
          <div className="head-full-inner">
            <div className="panel-head">
              <div className="instruments">
                {current.bpm && <BpmDial bpm={current.bpm} />}
                {current.camelot && <KeyWheel camelot={current.camelot} />}
              </div>
              <div className="fade" key={current.id}>
                <h2>{current.title}</h2>
                <p>{current.artist}</p>
                {current.genres.length > 0 && <p className="genres">{current.genres.join(', ')}</p>}
              </div>
            </div>
          </div>
        </div>
        <div className="head-mini" aria-hidden={!condensed}>
          <div className="head-mini-inner">
            <div className="mini-row">
              <div className="mini-song fade" key={current.id}>
                <h2>{current.title}</h2>
                <p>{current.artist}</p>
              </div>
              {current.bpm && <BpmDial bpm={current.bpm} mini />}
              {current.camelot && <KeyWheel camelot={current.camelot} mini />}
            </div>
          </div>
        </div>
      </header>
      <div className="scroll" ref={scroller} onScroll={onScroll}>
        <div className="keys" role="tablist" aria-label="Genre">
          <button className={`key${genre === null ? ' pressed' : ''}`} onClick={() => pickGenre(null)}>Top picks</button>
          {genres.map(g => (
            <button key={g} className={`key${genre === g ? ' pressed' : ''}`} onClick={() => pickGenre(genre === g ? null : g)}>{g} <i>{counts.get(g)}</i></button>
          ))}
        </div>
        <ul className="rows">
          {shown.map((s, i) => <Row key={i} s={s} i={i} onPick={song => { setGenre(null); onPick(song); }} />)}
          {shown.length === 0 && <li className="empty">No follow-ups with a BPM and key.</li>}
        </ul>
      </div>
    </section>
  );
}
