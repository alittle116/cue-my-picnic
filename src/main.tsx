import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { demoTapsEnabled, startDemoTaps } from './lib/demoTaps.ts';
import './styles.css';

if (demoTapsEnabled(window.location.search)) startDemoTaps();

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
