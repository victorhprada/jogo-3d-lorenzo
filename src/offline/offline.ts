// The page's side of playing without internet: see worker.js. Only the published version has it.
const worker = import.meta.env.PROD ? navigator.serviceWorker : undefined;

/** Starts using a version downloaded on an earlier visit, which reloads the page; false when there is none. */
export async function takeUpdate(): Promise<boolean> {
  const waiting = (await worker?.getRegistration().catch(() => undefined))?.waiting;
  if (!waiting) return false;
  return new Promise((resolve) => {
    worker!.addEventListener('controllerchange', () => location.reload(), { once: true });
    waiting.postMessage('use');
    setTimeout(resolve, 3000, false); // it did not answer: play the version at hand
  });
}

/** Downloads the game for later. ready: everything is stored. */
export function keepOffline(ready: () => void) {
  if (!worker) return;
  // Registering again does not look for a new version, so that is asked for; without internet it just fails.
  worker.register('/sw.js').then((kept) => { if (kept.active) kept.update().catch(() => {}); })
    .catch((error) => console.warn('Offline mode is not available', error));
  worker.ready.then(ready);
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
