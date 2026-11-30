export function formatSynced(ts: number | null, now = Date.now()): string {
  if (!ts) return 'Not synced yet';
  const mins = Math.round((now - ts) / 60000);
  if (mins < 1) return 'Synced just now';
  if (mins < 60) return `Synced ${mins} min ago`;
  const d = new Date(ts);
  const sameDay = new Date(now).toDateString() === d.toDateString();
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return sameDay ? `Synced today at ${time}` : `Synced ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${time}`;
}

// Match ramp: 16 steps from weak grey to white.
export function matchStep(score: number): number {
  return Math.min(15, Math.max(0, Math.round(((score - 70) / 30) * 15)));
}
export function matchColor(score: number): string {
  const t = matchStep(score) / 15;
  const from = [0xae, 0xb2, 0xbb];
  const c = from.map(v => Math.round(v + (255 - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
export const litLeds = (score: number, total = 24) =>
  Math.round(Math.min(1, Math.max(0, (score - 70) / 30)) * total);

export const signed = (n: number, digits = 1) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(digits)}`;
