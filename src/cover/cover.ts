import { loadChoice } from '../quality.ts';
import { picture, SCENES } from './scenes.ts';
import type { CoverMessage } from './worker.ts';

// Loaded before the game itself, so the cover is on screen while the city is being built.
const storm = new URLSearchParams(location.search).get('heroi') === 'estrondo';
const scenes = SCENES[storm ? 'estrondo' : 'carcara'];
// 4K is a much bigger download: only for a large screen that shows the difference, and never on phones or low graphics.
const large = Math.max(innerWidth, innerHeight * 16 / 9) * devicePixelRatio > 2100 && !matchMedia('(pointer: coarse)').matches
  && loadChoice(new URLSearchParams(location.search).get('graficos')) !== 'baixo';
const cover = document.getElementById('cover')!;
const still = cover.querySelector('img')!;
still.style.objectPosition = `${scenes[0].focus * 100}% 30%`;
still.src = picture(scenes[0].name, large);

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
    // More pixels than the picture has only cost time.
    const { clientWidth: width, clientHeight: height } = cover, scale = Math.min(devicePixelRatio, (large ? 3840 : 1920) / Math.max(width, height, 1));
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
  send({ canvas: offscreen, scenes, large }, [offscreen]);
}
animate();

/** The cover is only for the first start: a paused game shows the game behind the menu. */
export function closeCover() {
  stop();
  cover.hidden = true;
}
