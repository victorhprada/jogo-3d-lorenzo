// Convex polygons as flat [x, z, x, z, ...] lists. Edges run so that (dz, -dx) points outwards.

export type Poly = number[];

export const rect = (x0: number, z0: number, x1: number, z1: number): Poly => [x0, z0, x1, z0, x1, z1, x0, z1];

export const regular = (x: number, z: number, radius: number, sides: number, turn = 0): Poly =>
  Array.from({ length: sides }, (_, i) => turn + (i / sides) * Math.PI * 2).flatMap((a) => [x + Math.cos(a) * radius, z + Math.sin(a) * radius]);

/** Keeps the part where nx * x + nz * z <= d. */
export function clip(p: Poly, nx: number, nz: number, d: number): Poly {
  const out: Poly = [];
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length;
    const a = nx * p[i] + nz * p[i + 1] - d, b = nx * p[j] + nz * p[j + 1] - d;
    if (a <= 0) out.push(p[i], p[i + 1]);
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
      const t = a / (a - b);
      out.push(p[i] + (p[j] - p[i]) * t, p[i + 1] + (p[j + 1] - p[i + 1]) * t);
    }
  }
  // Corners closer than a centimetre would leave edges without a direction.
  const clean = out.filter((_, i) => { const k = i & ~1, j = (k + 2) % out.length; return Math.hypot(out[j] - out[k], out[j + 1] - out[k + 1]) > 0.01; });
  return clean.length >= 6 ? clean : [];
}

/** Outward unit normal and offset of every edge: [nx, nz, d]. */
export function planes(p: Poly): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], l = Math.hypot(dx, dz);
    if (l > 1e-6) out.push([dz / l, -dx / l, (dz * p[i] - dx * p[i + 1]) / l]);
  }
  return out;
}

export const inset = (p: Poly, m: number): Poly => planes(p).reduce((q, [nx, nz, d]) => clip(q, nx, nz, d - m), p);
export const intersect = (p: Poly, q: Poly): Poly => planes(q).reduce((r, [nx, nz, d]) => clip(r, nx, nz, d), p);

/** Moves every edge outwards by m. */
export function outset(p: Poly, m: number): Poly {
  const e = planes(p);
  return e.flatMap(([ax, az, ad], i) => {
    const [bx, bz, bd] = e[(i + e.length - 1) % e.length], k = ax * bz - az * bx, a = ad + m, b = bd + m;
    return [(a * bz - b * az) / k, (ax * b - bx * a) / k];
  });
}

/** Cuts 45 degree corners off a rectangle. */
export function chamfer(p: Poly, cut: number): Poly {
  const [x0, z0, x1, z1] = bounds(p), k = Math.SQRT1_2;
  return [[-k, -k, x0, z0], [k, -k, x1, z0], [k, k, x1, z1], [-k, k, x0, z1]].reduce((q, [nx, nz, x, z]) => clip(q, nx, nz, nx * x + nz * z - cut * k), p);
}

export function bounds(p: Poly): [number, number, number, number] {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]);
    z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]);
  }
  return [x0, z0, x1, z1];
}

export function area(p: Poly) {
  let sum = 0;
  for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; sum += p[i] * p[j + 1] - p[j] * p[i + 1]; }
  return sum / 2;
}

export function centre(p: Poly): [number, number] {
  let x = 0, z = 0;
  for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; }
  return [(x * 2) / p.length, (z * 2) / p.length];
}

/** The same as asking planes(p), without a list: it runs for every cell of the city map. */
export function contains(p: Poly, x: number, z: number) {
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], l = Math.hypot(dx, dz);
    if (l > 1e-6 && (dz / l) * x + (-dx / l) * z > (dz * p[i] - dx * p[i + 1]) / l) return false;
  }
  return true;
}

/** Whether the segment a-b comes within m metres of the polygon; corners count as square. */
export function crosses(p: Poly, ax: number, az: number, bx: number, bz: number, m: number) {
  let from = 0, to = 1;
  for (const [nx, nz, d] of planes(p)) {
    const a = nx * ax + nz * az - d - m, b = nx * bx + nz * bz - d - m;
    if (a >= 0 && b >= 0) return false;
    if (a > 0) from = Math.max(from, a / (a - b)); else if (b > 0) to = Math.min(to, a / (a - b));
  }
  return from < to;
}

export const isBox = (p: Poly) => p.length === 8 && planes(p).every(([nx, nz]) => Math.abs(nx * nz) < 1e-9);
