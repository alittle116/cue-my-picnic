import { litLeds } from '../lib/format.ts';

// 24 LEDs around a circle. Lit LEDs are chartreuse with an ink bezel.
export function ScoreRing({ score }: { score: number }) {
  const lit = litLeds(score);
  const r = 21;
  return (
    <div className="ring" aria-label={`Match ${Math.round(score)}`}>
      <svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
          const on = i < lit;
          return (
            <circle
              key={i}
              cx={26 + r * Math.cos(a)}
              cy={26 + r * Math.sin(a)}
              r={on ? 1.9 : 1.4}
              className={on ? 'led on' : 'led'}
            />
          );
        })}
      </svg>
      <span className="ring-score">{Math.round(score)}</span>
    </div>
  );
}
