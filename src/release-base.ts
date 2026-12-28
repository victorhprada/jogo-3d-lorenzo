// What the release pages share: the sliding pills and the light and dark themes. No three.js here, so that the history opens at once.
const $ = (id: string) => document.getElementById(id)!;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Calls tick on every frame while the element is on screen. */
export function whileSeen(element: Element, tick: (dt: number) => void) {
  let frame = 0, last = 0;
  const run = (now: number) => {
    tick(Math.min(Math.max(0, now - last) / 1000, 0.05));
    last = now;
    frame = requestAnimationFrame(run);
  };
  new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(frame);
    if (isIntersecting) { last = performance.now(); frame = requestAnimationFrame(run); }
  }).observe(element);
}

/** Calls make once, when the element is within a screen of showing: what is far down the page costs nothing until then. */
export function whenNear(element: Element, make: () => void) {
  const watch = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    watch.disconnect();
    make();
  }, { rootMargin: '100% 0px' });
  watch.observe(element);
}

/** A row of buttons with a dark pill that slides under the pressed one. */
function pills(row: HTMLElement) {
  const thumb = document.createElement('i');
  row.prepend(thumb);
  const place = () => {
    const on = row.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!on) return;
    thumb.style.cssText = `width: ${on.offsetWidth}px; height: ${on.offsetHeight}px; transform: translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
  };
  new ResizeObserver(() => {
    thumb.style.transition = 'none';
    place();
    thumb.offsetWidth; // applies the jump before the slide is allowed again
    thumb.style.transition = '';
  }).observe(row);
  return (value: string) => {
    for (const b of row.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.value === value));
    const { transition } = thumb.style;
    place();
    thumb.style.transition = transition;
  };
}
/** The same, with the buttons made here. Returns what presses one from outside. */
export function choices(row: HTMLElement, options: [value: string, label: string][], pick: (value: string) => void) {
  row.innerHTML = options.map(([value, label]) => `<button type="button" data-value="${value}" aria-pressed="false">${label}</button>`).join('');
  const press = pills(row);
  for (const b of row.querySelectorAll('button')) b.onclick = () => { press(b.dataset.value!); pick(b.dataset.value!); };
  return press;
}

// --- Light or dark: the device decides until somebody picks one here. ---
export type Theme = 'claro' | 'escuro';
const THEME = 'carcara-tema', root = document.documentElement;
export const theme = () => root.dataset.tema as Theme;
export function startThemes() {
  const paint = (next: string) => {
    root.dataset.tema = next;
    document.querySelector('meta[name=theme-color]')!.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim());
  };
  const press = choices($('themes'), [
    ['claro', '<svg viewBox="0 0 24 24" role="img" aria-label="Claro"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>'],
    ['escuro', '<svg viewBox="0 0 24 24" role="img" aria-label="Escuro"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/></svg>'],
  ], (next) => {
    try { localStorage.setItem(THEME, next); } catch { /* storage blocked: it lasts until the page closes */ }
    if (calm || !document.startViewTransition) paint(next);
    else document.startViewTransition(() => paint(next));
  });
  press(theme());
  paint(theme());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ({ matches }) => {
    try { if (localStorage.getItem(THEME)) return; } catch { /* storage blocked */ }
    const next = matches ? 'escuro' : 'claro';
    press(next);
    paint(next);
  });
}
