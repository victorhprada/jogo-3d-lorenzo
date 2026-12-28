// The page's side of playing without internet: see worker.js. Only the published version has it.
const worker = import.meta.env.PROD ? navigator.serviceWorker : undefined;

/** Starts using a version already downloaded, which reloads the page; false when there is none. */
export async function takeUpdate(): Promise<boolean> {
  const waiting = (await worker?.getRegistration().catch(() => undefined))?.waiting;
  if (!waiting) return false;
  return new Promise((resolve) => {
    worker!.addEventListener('controllerchange', () => location.reload(), { once: true });
    waiting.postMessage('use');
    setTimeout(resolve, 3000, false); // it did not answer: play the version at hand
  });
}

const HOUR = 3600e3;
/** Asks for a new version now, whenever the page comes back to the screen and every hour: a tablet may keep it open for days. */
function keepAsking(kept: ServiceWorkerRegistration) {
  const ask = () => { if (!document.hidden) kept.update().catch(() => {}); }; // without internet it just fails
  ask();
  document.addEventListener('visibilitychange', ask);
  setInterval(ask, HOUR);
}
/** For the pages around the game: they only ask, and the worker loads them again when the new version is here. */
export function watchVersion() {
  worker?.getRegistration().then((kept) => { if (kept) keepAsking(kept); }).catch(() => {});
}

/** Downloads the game for later. ready: everything is stored. update: a new version is here, waiting for takeUpdate. */
export function keepOffline(ready: () => void, update: () => void) {
  if (!worker) return;
  worker.register('/sw.js').then((kept) => {
    const follow = () => {
      const next = kept.installing;
      next?.addEventListener('statechange', () => { if (next.state === 'installed' && kept.active) update(); });
    };
    kept.addEventListener('updatefound', follow);
    follow(); // the download may have started before this page was listening
    if (kept.waiting) update();
  }).catch((error) => console.warn('Offline mode is not available', error));
  // Registering again does not look for a new version. On the first visit there is nothing to ask before all is stored.
  worker.ready.then((kept) => { ready(); keepAsking(kept); });
}

/** Shows the button that installs the game as an app, in browsers that allow it. */
export function offerInstall(button: HTMLElement) {
  let ask: (Event & { prompt(): Promise<unknown> }) | null = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ask = e as typeof ask;
    button.hidden = false;
  });
  addEventListener('appinstalled', () => { button.hidden = true; });
  button.addEventListener('click', () => {
    ask?.prompt(); // works only once
    button.hidden = true;
  });
}
