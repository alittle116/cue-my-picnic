import { formatCamelot, type Camelot } from '../lib/camelot.ts';
import { PITCH_RANGE } from '../lib/config.ts';
import { useGlide, useKeyGlide } from '../useGlide.ts';

// BPM dial: 25 LEDs on a 270 degree arc, 60 to 180 BPM in steps of 5.
// Chartreuse marks the song, blue marks the plus or minus 8 percent pitch range.
export function BpmDial({ bpm, mini = false }: { bpm: number; mini?: boolean }) {
  const shown = useGlide(bpm); // the LEDs sweep and the number counts to the new tempo
  const lo = shown * (1 - PITCH_RANGE);
  const hi = shown * (1 + PITCH_RANGE);
  // Mini: 48px disc for the condensed header, same LED logic on a smaller ring.
  // One beat in milliseconds. Always on. The CSS animations use this as their clock.
  const beatVars = { '--beat': `${60000 / bpm}ms` } as React.CSSProperties;
  const idx = Math.min(24, Math.max(0, (shown - 60) / 5));
  const angle = ((-225 + (idx / 24) * 270) * Math.PI) / 180;
  const c = mini ? 24 : 48;
  const r = mini ? 20 : 40;
  const size = mini ? 48 : 96;
  return (
    <div className={`dial${mini ? ' mini' : ''}`} aria-label={`${Math.round(bpm)} BPM`}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        {Array.from({ length: 25 }, (_, i) => {
          const value = 60 + i * 5;
          const a = ((-225 + (i / 24) * 270) * Math.PI) / 180;
          const x = c + r * Math.cos(a);
          const y = c + r * Math.sin(a);
          const cls = Math.abs(value - shown) <= 2.5 ? 'led on' : value >= lo && value <= hi ? 'led pitch' : 'led';
          const rad = mini ? (cls === 'led on' ? 2 : 1.3) : cls === 'led' ? 1.8 : 2.4;
          return <circle key={i} cx={x} cy={y} r={rad} className={cls} />;
        })}
        {/* Beat flash: a glow that bursts on the tempo LED once per beat. Follows the LED while it glides. */}
        <circle
          key={`beat-${bpm}`}
          className="beat"
          cx={c + r * Math.cos(angle)}
          cy={c + r * Math.sin(angle)}
          r={mini ? 3.5 : 5}
          style={beatVars}
        />
      </svg>
      <div className="dial-read">
        <b>{Math.round(shown)}</b>
        {/* Bar counter: four steps, one per beat, in place of the BPM label. Big dial only. */}
        {!mini && (
          <span className="steps" key={`steps-${bpm}`} style={beatVars} aria-hidden="true">
            {[0, 1, 2, 3].map(k => <i key={k} style={{ '--k': k } as React.CSSProperties} />)}
          </span>
        )}
      </div>
    </div>
  );
}

// Key wheel: 12 positions, B (major) outer ring, A (minor) inner ring, current key lit.
export function KeyWheel({ camelot, mini = false }: { camelot: Camelot; mini?: boolean }) {
  const lit = useKeyGlide(camelot); // the lit key moves around the wheel; the label changes at once
  if (mini) {
    // One ring of 12: current key lit, neighbors blue.
    return (
      <div className="dial mini" aria-label={`Key ${formatCamelot(camelot)}`}>
        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => {
            const n = i + 1;
            const a = ((n * 30 - 90) * Math.PI) / 180;
            const d = Math.abs(lit.n - n);
            const cls = n === lit.n ? 'led on' : d === 1 || d === 11 ? 'led pitch' : 'led';
            return <circle key={n} cx={24 + 20 * Math.cos(a)} cy={24 + 20 * Math.sin(a)} r={n === lit.n ? 2 : 1.3} className={cls} />;
          })}
        </svg>
        <div className="dial-read"><b>{formatCamelot(camelot)}</b></div>
      </div>
    );
  }
  return (
    <div className="dial" aria-label={`Key ${formatCamelot(camelot)}`}>
      <svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => {
          const n = i + 1;
          const a = ((n * 30 - 90) * Math.PI) / 180;
          return (['B', 'A'] as const).map(letter => {
            const r = letter === 'B' ? 40 : 28;
            const here = lit.n === n && lit.letter === letter;
            const adj =
              !here &&
              ((lit.n === n && lit.letter !== letter) ||
                (lit.letter === letter && (Math.abs(lit.n - n) === 1 || Math.abs(lit.n - n) === 11)));
            return (
              <circle
                key={`${n}${letter}`}
                cx={48 + r * Math.cos(a)}
                cy={48 + r * Math.sin(a)}
                r={here ? 2.8 : 1.8}
                className={here ? 'led on' : adj ? 'led pitch' : 'led'}
              />
            );
          });
        })}
      </svg>
      <div className="dial-read"><b>{formatCamelot(camelot)}</b><small>{camelot.letter === 'A' ? 'Minor' : 'Major'}</small></div>
    </div>
  );
}
