import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { startDemoTaps } from './lib/demoTaps.ts';
import './styles.css';

// Touch rings are always on for now (screen recording). Remove this line and src/lib/demoTaps.ts when done.
startDemoTaps();

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
