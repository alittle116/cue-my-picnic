// Demo mode: ?taps=1 shows a ring wherever the screen is touched. Off by default.
// Plain DOM on purpose: rings live on <body>, above the app, and never take part in hit testing.
export const TAP_RING = 44;
export const TAP_MS = 400;

export function demoTapsEnabled(search: string): boolean {
  return new URLSearchParams(search).get('taps') === '1';
}

export function startDemoTaps(): () => void {
  const onDown = (e: PointerEvent) => {
    const ring = document.createElement('div');
    ring.className = 'tap-ring';
    ring.setAttribute('aria-hidden', 'true');
    ring.style.left = `${e.clientX}px`;
    ring.style.top = `${e.clientY}px`;
    document.body.appendChild(ring);
    const remove = () => ring.remove();
    ring.addEventListener('animationend', remove, { once: true });
    setTimeout(remove, TAP_MS + 200); // fallback if animations are off
  };
  // Capture phase, so the ring still shows when the app stops propagation. Passive: it never blocks scrolling.
  window.addEventListener('pointerdown', onDown, { capture: true, passive: true });
  return () => window.removeEventListener('pointerdown', onDown, { capture: true });
}
