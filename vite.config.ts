import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the app works under github.io/cue-my-picnic/ without extra config.
export default defineConfig({ base: './', plugins: [react()] });
