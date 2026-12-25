import { picture, SCENES } from './scenes.ts';
import type { CoverMessage } from './worker.ts';

// Loaded before the game itself, so the cover is on screen while the city is being built.
const storm = new URLSearchParams(location.search).get('heroi') === 'estrondo';
const scenes = SCENES[storm ? 'estrondo' : 'carcara'];
const cover = document.getElementById('cover')!;
const still = cover.querySelector('img')!;
still.style.objectPosition = `${scenes[0].focus * 100}% 30%`;
still.src = picture(scenes[0].name);

// The texts are written for Carcará; the other hero brings his own in the attributes.
if (storm) for (const el of document.querySelectorAll<HTMLElement>('[data-estrondo]')) {
  if (el.dataset.estrondo) el.textContent = el.dataset.estrondo;
  else el.hidden = true;
}
for (const el of document.querySelectorAll<HTMLElement>('[data-so-estrondo]')) el.hidden = !storm;

let stop = () => {};
/** The first picture stays still under the canvas, and is all there is for who asked for less motion or has an old browser. */
function animate() {
  const canvas = cover.querySelector('canvas')!;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !canvas.transferControlToOffscreen) return;
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  const send = (message: CoverMessage, transfer: Transferable[] = []) => worker.postMessage(message, transfer);
  const resize = () => {
    // The pictures are 1536 px wide: more than this only costs time.
    const { clientWidth: width, clientHeight: height } = cover, scale = Math.min(devicePixelRatio, 1920 / Math.max(width, height, 1));
    send({ width: Math.round(width * scale), height: Math.round(height * scale) });
  };
  // The shop hides the cover, which then measures zero and stops being drawn.
  const watch = new ResizeObserver(resize);
  const lean = (e: PointerEvent) => send({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 });
  stop = () => {
    worker.terminate();
    watch.disconnect();
    removeEventListener('pointermove', lean);
  };
  worker.addEventListener('message', ({ data }) => { if (data === 'ready') canvas.classList.add('ready'); else stop(); });
  worker.addEventListener('error', () => stop());
  watch.observe(cover);
  addEventListener('pointermove', lean);
  resize();
  const offscreen = canvas.transferControlToOffscreen();
  send({ canvas: offscreen, scenes }, [offscreen]);
}
animate();

/** The cover is only for the first start: a paused game shows the game behind the menu. */
export function closeCover() {
  stop();
  cover.hidden = true;
}
