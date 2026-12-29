import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Writes dist/sw.js, which keeps every published file in the browser: see src/offline/worker.js. */
function offline(): Plugin {
  let out = '';
  const hash = (data: string | Buffer) => createHash('sha256').update(data).digest('hex').slice(0, 12);
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) { out = join(config.root, config.build.outDir); },
    closeBundle() {
      const files: Record<string, string> = {};
      for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile() || entry.name === 'sw.js' || entry.name.endsWith('-4k.webp') /* only for large screens, see worker.js */ || entry.name.startsWith('.') || entry.parentPath.endsWith(`${sep}loja`) /* keepsakes: only fetched by who asks for one */ || entry.parentPath.endsWith(`${sep}livros`) /* books: kept when somebody opens one, see worker.js */) continue;
        const file = join(entry.parentPath, entry.name), path = file.slice(out.length).split(sep).join('/');
        files[path === '/index.html' ? '/' : path] = hash(readFileSync(file));
      }
      const list = JSON.stringify(Object.fromEntries(Object.entries(files).sort()));
      const worker = readFileSync(new URL('./src/offline/worker.js', import.meta.url), 'utf8');
      writeFileSync(join(out, 'sw.js'), worker.replace('__FILES__', () => list).replace('__VERSION__', hash(worker + list)));
    },
  };
}

// The published version has the game, its release page, the characters, the calendar of events and the history of versions; the other .html files are test pages.
export default defineConfig({ plugins: [offline()], build: { rollupOptions: { input: ['index.html', 'release.html', 'personagens.html', 'eventos.html', 'historico.html'] } } });
