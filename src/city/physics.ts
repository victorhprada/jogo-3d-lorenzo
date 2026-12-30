import { Vector3 } from 'three';
import type { Hit, World } from '../contracts.ts';
import { COAST, CURB, SEA_BED, SEA_LEVEL } from './layout.ts';
import type { Layout } from './layout.ts';
import { contains, planes } from './polygon.ts';
import { BERTHS, hulls } from './steamer.ts';
import { inLake, lakeBed, onLand } from './water.ts';

const CELL = 20;
const NX = 126, NZ = 134;
const X0 = -1260, Z0 = -1340;
const STEP = 0.4;
export const LIMITS = { x0: -800, x1: 800, z0: -1250, z1: 1250, top: 450 };

const cellX = (v: number) => Math.min(NX - 1, Math.max(0, Math.floor((v - X0) / CELL)));
const cellZ = (v: number) => Math.min(NZ - 1, Math.max(0, Math.floor((v - Z0) / CELL)));
const shore = planes(COAST);
/** Feet this far under the streets are in the river, beside the rock of the island, or in the bowl of the lake. */
const UNDER = -1;
/** The island is flat rock with a lake dug into it, standing on the river bed. */
const terrain = (x: number, z: number, fromY: number) => (inLake(x, z) ? lakeBed(x, z) : onLand(x, z) && fromY >= UNDER ? 0 : SEA_BED);
/** The lawn that the layout lays over the whole park; in the lake the water takes its place. */
const overLake = (top: number) => top <= CURB + 1e-6;

export function createPhysics(layout: Layout): Omit<World, 'update'> {
  const { shapes } = layout, s = [...layout.solids], moored = s.length;
  // The ship of Porto Áureo, once for each berth, sunk out of reach until she comes alongside.
  const ships = layout.crafts ? [] : BERTHS.map(hulls);
  for (const [x0, , z0, x1, , z1] of ships.flat()) s.push(x0, -99, z0, x1, -99, z1);
  const walls = new Map([...shapes].map(([i, p]) => [i, planes(p)]));
  const grid: number[][] = Array.from({ length: NX * NZ }, () => []);
  for (let i = 0; i < s.length; i += 6)
    for (let cz = cellZ(s[i + 2]); cz <= cellZ(s[i + 5]); cz++)
      for (let cx = cellX(s[i]); cx <= cellX(s[i + 3]); cx++) grid[cz * NX + cx].push(i);

  const normal = new Vector3();

  function groundHeight(x: number, z: number, fromY: number) {
    const lake = inLake(x, z);
    let best = terrain(x, z, fromY + STEP);
    for (const i of grid[cellZ(z) * NX + cellX(x)])
      if (s[i + 4] > best && !(lake && overLake(s[i + 4])) && s[i + 4] <= fromY + STEP && x >= s[i] && x <= s[i + 3] && z >= s[i + 2] && z <= s[i + 5]
        && (!shapes.has(i) || contains(shapes.get(i)!, x, z))) best = s[i + 4];
    return best;
  }

  const push = { x: 0, z: 0 };
  /** How far a circle reaches into a solid's footprint; writes the way out to push. */
  function overlap(i: number, x: number, z: number, radius: number) {
    const p = shapes.get(i);
    if (p) {
      let least = -Infinity, near = Infinity;
      for (const [nx, nz, d] of walls.get(i)!) {
        const out = nx * x + nz * z - d;
        if (out > least) { least = out; push.x = nx; push.z = nz; }
      }
      if (least <= 1e-6) return radius - least;
      for (let a = 0; a < p.length; a += 2) {
        const b = (a + 2) % p.length, ex = p[b] - p[a], ez = p[b + 1] - p[a + 1];
        const t = Math.min(1, Math.max(0, ((x - p[a]) * ex + (z - p[a + 1]) * ez) / (ex * ex + ez * ez)));
        const dx = x - p[a] - ex * t, dz = z - p[a + 1] - ez * t, gap = Math.hypot(dx, dz);
        if (gap < near) { near = gap; push.x = dx / gap; push.z = dz / gap; }
      }
      return radius - near;
    }
    const dx = x - Math.min(Math.max(x, s[i]), s[i + 3]), dz = z - Math.min(Math.max(z, s[i + 2]), s[i + 5]), gap = Math.hypot(dx, dz);
    if (gap > 1e-6) { push.x = dx / gap; push.z = dz / gap; return radius - gap; }
    const w = x - s[i], e = s[i + 3] - x, n = z - s[i + 2], f = s[i + 5] - z, least = Math.min(w, e, n, f);
    push.x = least === w ? -1 : least === e ? 1 : 0;
    push.z = push.x ? 0 : least === n ? -1 : 1;
    return least + radius;
  }

  /** Resolves the deepest overlap at pos; false when there is none. */
  function pushOut(pos: Vector3, radius: number, height: number) {
    let depth = 1e-5, nx = 0, ny = 0, nz = 0;
    const lake = inLake(pos.x, pos.z);
    const cx1 = cellX(pos.x + radius), cz1 = cellZ(pos.z + radius);
    for (let cz = cellZ(pos.z - radius); cz <= cz1; cz++) for (let cx = cellX(pos.x - radius); cx <= cx1; cx++) {
      for (const i of grid[cz * NX + cx]) {
        if (s[i + 4] <= pos.y + STEP || s[i + 1] >= pos.y + height || (lake && overLake(s[i + 4]))) continue;
        let d = overlap(i, pos.x, pos.z, radius);
        if (d <= 0) continue;
        // Head just under a slab: go down instead of sideways, if the floor allows it.
        const drop = pos.y + height - s[i + 1];
        const down = drop < d && drop < height / 2 && pos.y - drop >= groundHeight(pos.x, pos.z, pos.y) - 1e-6;
        if (down) d = drop;
        if (d > depth) { depth = d; nx = down ? 0 : push.x; ny = down ? -1 : 0; nz = down ? 0 : push.z; }
      }
    }
    if (depth <= 1e-5) return false;
    pos.x += nx * depth; pos.y += ny * depth; pos.z += nz * depth;
    normal.x += nx; normal.y += ny; normal.z += nz;
    return true;
  }

  function collide(pos: Vector3, radius: number, height: number) {
    normal.set(0, 0, 0);
    let touched = false;
    // Under the streets the island is solid: a diver is turned back by its nearest shore.
    if (pos.y + STEP < UNDER && !inLake(pos.x, pos.z)) {
      let out = -Infinity, side = 0;
      shore.forEach(([nx, nz, d], k) => { const o = nx * pos.x + nz * pos.z - d; if (o > out) { out = o; side = k; } });
      if (out < radius) {
        const [nx, nz] = shore[side];
        pos.x += nx * (radius - out); pos.z += nz * (radius - out);
        normal.x += nx; normal.z += nz;
        touched = true;
      }
    }
    for (let k = 0; k < 8 && pushOut(pos, radius, height); k++) touched = true;
    // Soft limits: each call returns part of the overshoot.
    const ox = Math.max(0, pos.x - LIMITS.x1) + Math.min(0, pos.x - LIMITS.x0);
    const oy = Math.max(0, pos.y - LIMITS.top);
    const oz = Math.max(0, pos.z - LIMITS.z1) + Math.min(0, pos.z - LIMITS.z0);
    if (ox || oy || oz) {
      pos.x -= ox * 0.15; pos.y -= oy * 0.15; pos.z -= oz * 0.15;
      normal.x -= Math.sign(ox); normal.y -= Math.sign(oy); normal.z -= Math.sign(oz);
      touched = true;
    }
    if (!touched) return null;
    // Opposite pushes (a gap narrower than the capsule) cancel out; any unit vector will do.
    return normal.lengthSq() > 1e-6 ? normal.normalize() : normal.set(0, 1, 0);
  }

  function raycast(origin: Vector3, dir: Vector3, maxDistance: number): Hit | null {
    let best = maxDistance, axis = -1;
    const n = new Vector3();
    // The island is a convex prism standing in the sea.
    let enter = dir.y < 0 ? -origin.y / dir.y : -Infinity, leave = Infinity;
    if (origin.y > 0 && dir.y >= 0) enter = Infinity;
    let side = -1;
    shore.forEach(([nx, nz, d], k) => {
      const v = nx * dir.x + nz * dir.z, gap = d - nx * origin.x - nz * origin.z, t = gap / v;
      if (v < 0 && t > enter) { enter = t; side = k; } else if (v > 0) leave = Math.min(leave, t); else if (v === 0 && gap < 0) leave = -Infinity;
    });
    // From above a ray stops at the surface of the river; from inside it goes on to the bed.
    const sea = dir.y < 0 ? ((origin.y > SEA_LEVEL ? SEA_LEVEL : SEA_BED) - origin.y) / dir.y : Infinity;
    if (enter >= 0 && enter <= leave && enter <= Math.min(best, sea)) {
      best = enter; axis = 3;
      if (side < 0) n.set(0, 1, 0); else n.set(shore[side][0], 0, shore[side][1]);
    } else if (sea >= 0 && sea <= best) { best = sea; axis = 3; n.set(0, 1, 0); }
    const ix = 1 / dir.x, iy = 1 / dir.y, iz = 1 / dir.z;
    // Clip to the grid, then walk its cells.
    const span = (o: number, inv: number, from: number, to: number, near: boolean) => {
      if (!Number.isFinite(inv)) return (o >= from && o <= to) === near ? -Infinity : Infinity;
      const a = (from - o) * inv, b = (to - o) * inv;
      return near ? Math.min(a, b) : Math.max(a, b);
    };
    const x1 = X0 + NX * CELL, z1 = Z0 + NZ * CELL;
    let t = Math.max(0, span(origin.x, ix, X0, x1, true), span(origin.z, iz, Z0, z1, true));
    const exit = Math.min(span(origin.x, ix, X0, x1, false), span(origin.z, iz, Z0, z1, false));
    let cx = cellX(origin.x + dir.x * t), cz = cellZ(origin.z + dir.z * t);
    while (t <= best && t <= exit && cx >= 0 && cx < NX && cz >= 0 && cz < NZ) {
      for (const i of grid[cz * NX + cx]) {
        let near = -Infinity, far = Infinity, hitAxis = -1;
        for (let a = 0; a < 3; a++) {
          const o = a === 0 ? origin.x : a === 1 ? origin.y : origin.z;
          const v = a === 0 ? dir.x : a === 1 ? dir.y : dir.z;
          if (v === 0) { if (o <= s[i + a] || o >= s[i + 3 + a]) far = -Infinity; continue; }
          const inv = a === 0 ? ix : a === 1 ? iy : iz;
          const t0 = ((inv > 0 ? s[i + a] : s[i + 3 + a]) - o) * inv, t1 = ((inv > 0 ? s[i + 3 + a] : s[i + a]) - o) * inv;
          if (t0 > near) { near = t0; hitAxis = a; }
          if (t1 < far) far = t1;
        }
        if (near > far || near >= best || far < 0) continue;
        let face = -1;
        const edges = walls.get(i);
        if (edges) for (let k = 0; k < edges.length; k++) {
          const [nx, nz, d] = edges[k], v = nx * dir.x + nz * dir.z, gap = d - nx * origin.x - nz * origin.z;
          if (Math.abs(v) < 1e-12) { if (gap < 0) far = -Infinity; continue; }
          if (v > 0) far = Math.min(far, gap / v);
          // The footprint decides over its bounding box when both are reached together.
          else if (gap / v > near - 1e-9) { near = Math.max(near, gap / v); face = k; }
        }
        if (near < 0 || near > far || near >= best) continue;
        best = near; axis = hitAxis;
        if (face >= 0) { axis = 3; n.set(edges![face][0], 0, edges![face][1]); }
      }
      const tx = dir.x === 0 ? Infinity : (X0 + (cx + (dir.x > 0 ? 1 : 0)) * CELL - origin.x) * ix;
      const tz = dir.z === 0 ? Infinity : (Z0 + (cz + (dir.z > 0 ? 1 : 0)) * CELL - origin.z) * iz;
      t = Math.min(tx, tz);
      if (tx < tz) cx += Math.sign(dir.x); else cz += Math.sign(dir.z);
    }
    if (axis < 0) return null;
    if (axis < 3) n.set(0, 0, 0).setComponent(axis, -Math.sign(dir.getComponent(axis)));
    return { distance: best, point: origin.clone().addScaledVector(dir, best), normal: n };
  }

  function moor(berth: number) {
    ships.flat().forEach(([, y0, , , y1], i) => {
      const here = Math.floor(i / ships[0].length) === berth;
      s[moored + i * 6 + 1] = here ? y0 : -99;
      s[moored + i * 6 + 4] = here ? y1 : -99;
    });
  }

  return { moor, spawn: new Vector3(layout.spawn.x, layout.spawn.y, layout.spawn.z), groundHeight, collide, raycast };
}
