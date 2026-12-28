// Service worker: keeps the whole game in the browser, so it opens without internet.
// The build (vite.config.ts) fills in FILES, the address and the hash of each file. A new build is downloaded in the
// background, only what changed. With the game open, the page says when it may take over, so that no match is cut short
// (src/offline/offline.ts); with only the other pages open, it takes over at once and they load again.
const FILES = __FILES__, VERSION = '__VERSION__';
const PREFIX = 'carcara-', CACHE = PREFIX + VERSION, LIST = '/offline-list.json';
/** Pictures of the books somebody opened. Its name has no PREFIX, so that it outlives the versions. */
const BOOKS = 'livros';

/** The windows of this site, also those that this version does not serve yet. */
const windows = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });
const isGame = ({ url }) => ['/', '/index.html'].includes(new URL(url).pathname);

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
  if (!(await windows()).some(isGame)) await self.skipWaiting();
}

async function activate() {
  const old = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE);
  for (const name of old) await caches.delete(name);
  await self.clients.claim();
  // Done here and not in the pages, so that also those of versions that did not know how to do it are renewed.
  if (old.length) for (const page of await windows()) if (!isGame(page)) page.navigate(page.url).catch(() => {});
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
