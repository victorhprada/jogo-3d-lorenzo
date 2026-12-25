import { defineConfig } from 'vite';

// The published version has the game and its release page; the other .html files are test pages.
export default defineConfig({ build: { rollupOptions: { input: ['index.html', 'release.html'] } } });
