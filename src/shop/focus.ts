/** Gamepad in a panel: goes to the closest button on that side. */
export function moveFocus(dialog: HTMLElement, right: number, down: number) {
  if (!right && !down) return;
  const middle = (r: DOMRect) => [r.x + r.width / 2, r.y + r.height / 2], [x, y] = middle((dialog.contains(document.activeElement) ? document.activeElement! : dialog).getBoundingClientRect());
  let best: HTMLElement | null = null, least = Infinity;
  for (const button of dialog.querySelectorAll<HTMLElement>('button, input')) {
    const [u, v] = middle(button.getBoundingClientRect()), along = down ? (v - y) * down : (u - x) * right, aside = Math.abs(down ? u - x : v - y);
    if (!button.checkVisibility() || along < 4 || (!down && aside > 20) || along + aside * 0.6 >= least) continue;
    best = button;
    least = along + aside * 0.6;
  }
  best?.focus();
}
