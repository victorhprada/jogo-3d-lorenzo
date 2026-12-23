const DEADZONE = 0.12;

/** Removes stick drift and rescales, so movement starts from zero at the deadzone edge. */
export function stick(x: number, y: number): [number, number] {
  const length = Math.hypot(x, y);
  if (length <= DEADZONE) return [0, 0];
  const scale = (Math.min(length, 1) - DEADZONE) / (1 - DEADZONE) / length;
  return [x * scale, y * scale];
}

const BOUNCE = 0.4;

/** Turns a stick click, which is hard to keep down for seconds, into a held button: a press starts the charge,
 *  and once it is full the next press, or letting go of a long one, ends it. Lost contact in between does not matter. */
export function createLatch() {
  let on = false, before = false, since = BOUNCE;
  return (down: boolean, full: boolean, dt: number) => {
    since += dt;
    if (down !== before && (on ? full : down && since >= BOUNCE)) { on = !on; since = 0; }
    before = down;
    return on;
  };
}
