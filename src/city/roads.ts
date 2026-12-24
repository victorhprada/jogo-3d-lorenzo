import type { Street } from './layout.ts';
import { contains } from './polygon.ts';

const AROUND = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)])];

/** Tells whether a road comes within room metres of (x, z). Looks at the point and at eight around it: roads are wider than the gaps. */
export function createRoads(streets: Street[]) {
  const boxes = streets.map(({ p }) => {
    const xs = p.filter((_, i) => i % 2 === 0), zs = p.filter((_, i) => i % 2);
    return { p, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
  });
  return (x: number, z: number, room: number) => boxes.some(({ p, x0, x1, z0, z1 }) =>
    x > x0 - room && x < x1 + room && z > z0 - room && z < z1 + room && AROUND.some(([u, w]) => contains(p, x + u * room, z + w * room)));
}
