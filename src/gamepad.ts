const DEADZONE = 0.12;

/** Removes stick drift and rescales, so movement starts from zero at the deadzone edge. */
export function stick(x: number, y: number): [number, number] {
  const length = Math.hypot(x, y);
  if (length <= DEADZONE) return [0, 0];
  const scale = (Math.min(length, 1) - DEADZONE) / (1 - DEADZONE) / length;
  return [x * scale, y * scale];
}
