const REACH = 52; // px of thumb travel for a fully tilted stick

/** Thumb offset from where it landed, as a stick from -1 to 1 that never leaves the unit circle. */
export function thumb(dx: number, dy: number, reach = REACH): [number, number] {
  const scale = 1 / Math.max(reach, Math.hypot(dx, dy));
  return [dx * scale, dy * scale];
}

export interface TouchHandlers {
  /** Touches only count while this is true; otherwise the page behaves as usual. */
  enabled(): boolean;
  press(code: string): void;
  release(code: string): void;
  /** Finger drag in px, anywhere but on the stick. */
  look(dx: number, dy: number): void;
}

/** On-screen controls: a stick that appears under the left thumb, buttons that act as keys (`data-key`),
 *  and camera turning by dragging anywhere else, including from a held button. */
export function createTouch(root: HTMLElement, on: TouchHandlers) {
  const zone = root.querySelector<HTMLElement>('#stick-zone')!, base = root.querySelector<HTMLElement>('#stick')!, knob = base.firstElementChild as HTMLElement;
  const fingers = new Map<number, { x: number; y: number; button?: HTMLElement }>();
  const axes: [number, number] = [0, 0];
  let steering: { id: number; x: number; y: number } | null = null;

  function centre() {
    steering = null;
    axes[0] = axes[1] = 0;
    base.style.transform = knob.style.transform = '';
    base.classList.remove('on');
  }
  function let_go(button: HTMLElement) {
    button.classList.remove('on');
    on.release(button.dataset.key!);
  }

  document.addEventListener('touchstart', (e) => {
    if (!on.enabled()) return;
    e.preventDefault(); // no zoom, no scroll, no synthetic mouse clicks
    for (const t of e.changedTouches) {
      const target = t.target as HTMLElement, button = target.closest?.<HTMLElement>('[data-key]');
      if (!button && !steering && zone.contains(target)) {
        steering = { id: t.identifier, x: t.clientX, y: t.clientY };
        const home = base.getBoundingClientRect();
        base.style.transform = `translate(${t.clientX - home.left - home.width / 2}px, ${t.clientY - home.top - home.height / 2}px)`;
        base.classList.add('on');
        continue;
      }
      if (!button) { fingers.set(t.identifier, { x: t.clientX, y: t.clientY }); continue; }
      const key = button.dataset.key!;
      if (!('toggle' in button.dataset)) {
        button.classList.add('on');
        on.press(key);
        fingers.set(t.identifier, { x: t.clientX, y: t.clientY, button });
      } else {
        if (button.classList.toggle('on')) on.press(key); else on.release(key);
        fingers.set(t.identifier, { x: t.clientX, y: t.clientY });
      }
    }
  }, { passive: false });

  document.addEventListener('touchmove', (e) => {
    if (!on.enabled()) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === steering?.id) {
        [axes[0], axes[1]] = thumb(t.clientX - steering.x, t.clientY - steering.y);
        knob.style.transform = `translate(${axes[0] * REACH}px, ${axes[1] * REACH}px)`;
        continue;
      }
      const finger = fingers.get(t.identifier);
      if (!finger) continue;
      on.look(t.clientX - finger.x, t.clientY - finger.y);
      finger.x = t.clientX;
      finger.y = t.clientY;
    }
  }, { passive: false });

  function end(e: TouchEvent) {
    for (const t of e.changedTouches) {
      if (t.identifier === steering?.id) centre();
      const button = fingers.get(t.identifier)?.button;
      if (button) let_go(button);
      fingers.delete(t.identifier);
    }
  }
  document.addEventListener('touchend', end);
  document.addEventListener('touchcancel', end);

  return {
    /** Stick: right and down, -1 to 1. */
    axes,
    /** Lets go of everything, for when the game pauses. */
    reset() {
      centre();
      fingers.clear();
      for (const button of root.querySelectorAll<HTMLElement>('[data-key].on')) let_go(button);
    },
  };
}
