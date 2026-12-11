import { formatCamelot, type Camelot } from '../lib/camelot.ts';
import { PITCH_RANGE } from '../lib/config.ts';
import { useGlide, useKeyGlide } from '../useGlide.ts';

const rad = (deg: number) => (deg * Math.PI) / 180;

// Printed face for the big BPM dial: tick marks at every LED (longer every 30 BPM), 60/120/180 numerals, a readout window.
function BpmFace() {
  const at = (deg: number, r: number) => ({ x: 48 + r * Math.cos(rad(deg)), y: 48 + r * Math.sin(rad(deg)) });
  return (
    <g className="face">
      {Array.from({ length: 25 }, (_, i) => {
        const deg = -225 + (i / 24) * 270;
        const major = (60 + i * 5) % 30 === 0;
        const a = at(deg, major ? 42.7 : 43.5);
        const b = at(deg, major ? 45.2 : 44.8);
        return <line key={i} className={`tick${major ? ' major' : ''}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
      })}
      <circle className="window" cx="48" cy="48" r="23.3" />
      {([[0, '60'], [12, '120'], [24, '180']] as const).map(([i, t]) => {
        const p = at(-225 + (i / 24) * 270, 30.4);
        return <text key={t} className="scale" x={p.x} y={p.y}>{t}</text>;
      })}
    </g>
  );
}

// Printed face for the big key wheel: Camelot numbers 1 to 12 around the edge.
function WheelFace() {
  return (
    <g className="face">
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const deg = n * 30 - 90;
        return <text key={n} className="scale small" x={48 + 44.2 * Math.cos(rad(deg))} y={48 + 44.2 * Math.sin(rad(deg))}>{n}</text>;
      })}
    </g>
  );
}

// BPM dial: 25 LEDs on a 270 degree arc, 60 to 180 BPM in steps of 5.
// Chartreuse marks the song, blue marks the plus or minus 8 percent pitch range.
export function BpmDial({ bpm, mini = false }: { bpm: number; mini?: boolean }) {
  const shown = useGlide(bpm); // the LEDs sweep and the number counts to the new tempo
  const lo = shown * (1 - PITCH_RANGE);
  const hi = shown * (1 + PITCH_RANGE);
  // Mini: 48px disc for the condensed header, same LED logic on a smaller ring.
  // One beat in milliseconds. The step lights use this as their clock.
  const beatVars = { '--beat': `${60000 / bpm}ms` } as React.CSSProperties;
  const c = mini ? 24 : 48;
  const r = mini ? 20 : 40;
  const size = mini ? 48 : 96;
  return (
    <div className={`dial${mini ? ' mini' : ''}`} aria-label={`${Math.round(bpm)} BPM`}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        {!mini && <BpmFace />}
        {Array.from({ length: 25 }, (_, i) => {
          const value = 60 + i * 5;
          const a = ((-225 + (i / 24) * 270) * Math.PI) / 180;
          const x = c + r * Math.cos(a);
          const y = c + r * Math.sin(a);
          const cls = Math.abs(value - shown) <= 2.5 ? 'led on' : value >= lo && value <= hi ? 'led pitch' : 'led';
          const rad = mini ? (cls === 'led on' ? 2 : 1.3) : cls === 'led' ? 1.8 : 2.4;
          return <circle key={i} cx={x} cy={y} r={rad} className={cls} />;
        })}
      </svg>
      <div className="dial-read">
        <b>{Math.round(shown)}</b>
        {/* Step sequencer: four step lights, one per beat, in place of the BPM label. Big dial only. */}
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
        <WheelFace />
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
