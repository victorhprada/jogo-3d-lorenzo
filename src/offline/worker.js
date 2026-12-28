// Service worker: keeps the whole game in the browser, so it opens without internet.
// The build (vite.config.ts) fills in FILES, the address and the hash of each file. A new build is downloaded in the
// background, only what changed, and takes over the next time the page is opened (src/offline/offline.ts).
const FILES = __FILES__, VERSION = '__VERSION__';
const PREFIX = 'carcara-', CACHE = PREFIX + VERSION, LIST = '/offline-list.json';
/** Pictures of the books somebody opened. Its name has no PREFIX, so that it outlives the versions. */
const BOOKS = 'livros';

/** Copies from the version in use what did not change. */
async function reuse(cache) {
  const have = new Set();
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue;
    const old = await caches.open(name), list = await old.match(LIST).then((r) => r?.json());
    for (const [path, hash] of Object.entries(list ?? {})) {
      if (have.has(path) || FILES[path] !== hash) continue;
      const file = await old.match(path);
      if (file) { await cache.put(path, file); have.add(path); }
    }
  }
  return have;
}

async function install() {
  const cache = await caches.open(CACHE), have = await reuse(cache);
  // One file missing fails it all, and the browser tries again on the next visit: half a game is no use.
  await cache.addAll(Object.keys(FILES).filter((path) => !have.has(path)).map((path) => new Request(path, { cache: 'no-cache' })));
  await cache.put(LIST, new Response(JSON.stringify(FILES)));
}

async function activate() {
  for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
}

/** From the internet when there is some, so that a picture recorded again arrives; otherwise what was kept. */
async function bookPicture(request) {
  const cache = await caches.open(BOOKS);
  try {
    const file = await fetch(request);
    if (file.ok) await cache.put(request.url, file.clone()).catch(() => {}); // no room left: the book still opens
    return file;
  } catch {
    return (await cache.match(request.url)) ?? Response.error();
  }
}

addEventListener('install', (e) => e.waitUntil(install()));
addEventListener('activate', (e) => e.waitUntil(activate()));
addEventListener('message', (e) => { if (e.data === 'use') self.skipWaiting(); });
addEventListener('fetch', (e) => {
  const url = new URL(e.request.url), path = url.pathname === '/index.html' ? '/' : url.pathname;
  // The cover in 4K is not kept: without internet the common one takes its place.
  if (/^\/capa\/.+-4k\.webp$/.test(path)) {
    e.respondWith(fetch(e.request).catch(() => caches.open(CACHE).then((cache) => cache.match(path.replace('-4k', '')))).then((file) => file ?? Response.error()));
    return;
  }
  if (e.request.method === 'GET' && url.origin === location.origin && path.startsWith('/livros/')) { e.respondWith(bookPicture(e.request)); return; }
  if (e.request.method !== 'GET' || url.origin !== location.origin || !Object.hasOwn(FILES, path)) return;
  e.respondWith(caches.open(CACHE).then((cache) => cache.match(path)).then((file) => file ?? fetch(e.request)));
});
