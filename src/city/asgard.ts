// Asgard as the Eddas tell it and as the Viking Age built: a ring fortress of the Trelleborg kind (round rampart, four
// gates, two plank roads crossing, longhouses in squares of four), Valhalla roofed with golden shields on the plain in
// the middle, stave halls with tiered roofs, Yggdrasil by the well in the sacred grove, and Bifröst ending at Himinbjörg.
// It imports layout.ts, which imports this file: nothing here may read those constants outside a function.
import { BIFROST, COAST, CURB, GROUND, INNER, LAKE, PARK, SEA_LEVEL, STYLE, pathDistance } from './layout.ts';
import type { Craft, Street, Stroll } from './layout.ts';
import { bounds, clip, contains, crosses, inset, intersect, planes, rect, regular } from './polygon.ts';
import type { Poly } from './polygon.ts';

export interface Kit {
  rnd(): number;
  range(a: number, b: number): number;
  pick<T>(list: T[]): T;
  solid(p: Poly, y0: number, y1: number, style: number, color: number): void;
  tapered(p: Poly, y0: number, y1: number, style: number, color: number, taper: number, ridge?: number[]): void;
  ground(p: Poly, style: number, y?: number): void;
  put(kind: 'trees' | 'rocks' | Craft, x: number, z: number, y?: number, turn?: number, scale?: number, tint?: number): void;
  block(p: Poly, y0: number, y1: number): void;
  streets: Street[];
  strolls: Stroll[];
  solids: number[];
  shapes: Map<number, Poly>;
}

const TAR = [0x3a2a1e, 0x45321f, 0x4f3a26, 0x2f241c];
const SHINGLE = [0x5a4632, 0x6a5238, 0x4a3a2c];
const TURF = [0x5f7a3a, 0x6c8440, 0x52703a];
const GOLD = 0xd8a23a, BARK = 0x4e4034;
const CLOTH = [0x8a2f22, 0x2f4f73, 0xb58a34, 0x55663a, 0x6a4458];
/** What each object keeps clear: width, depth and height. Doors, smoke and ships have no box of their own. */
const SIZE = {
  fires: [1.7, 1.7, 0.7], barrels: [0.75, 0.75, 0.87], crates: [1.8, 0.85, 1.4], wood: [3.1, 1, 1.3], carts: [1.9, 2.8, 1], wells: [2.2, 2, 2.5], stalls: [3.6, 2.4, 2.4],
  shields: [3.5, 0.4, 1.4], spears: [2.4, 0.7, 1.6], anvils: [1.8, 0.8, 0.9], banners: [0.3, 0.3, 6], runes: [1.5, 0.6, 2.5], fish: [4, 1.3, 2.4], hay: [2.8, 2.8, 2.4], boats: [1.8, 5.4, 0.9],
} as const;
/** The rampart: radius to its middle, half its thickness and its height. */
export const RING = { radius: 430, half: 8, height: 8 };
export const YGGDRASIL = { x: 0, z: -560, top: 125 };
/** East end of the ridge of Valhalla; the west one mirrors it. */
export const RIDGE = { x: 78.3, y: 49 };
/** Portal in the middle of both long walls of Valhalla, drawn by valhalla.ts: distance of the wall from the middle of the hall,
 * columns (along the wall, off the wall, half their width), beam and gable (half the width, eaves, top, front). */
export const PORTAL = { wall: 23, columns: [7, 12.5], out: 4.1, half: 1.15, beam: 14.55, gable: { half: 15.6, y0: 14.5, y1: 35.6, front: 6.5 } };
/** Bays of carved wall round Valhalla: middle, outward direction, length, and whether a post stands there. */
export function valhallaBays() {
  const bays: { x: number; z: number; nx: number; nz: number; length: number; post: boolean }[] = [];
  const side = (x0: number, z0: number, x1: number, z1: number, n: number, post: (i: number) => boolean) => {
    const length = Math.hypot(x1 - x0, z1 - z0) / n, nx = (z0 - z1) / (length * n), nz = (x1 - x0) / (length * n);
    for (let i = 0; i < n; i++) bays.push({ x: x0 + ((x1 - x0) * (i + 0.5)) / n, z: z0 + ((z1 - z0) * (i + 0.5)) / n, nx, nz, length, post: post(i) });
  };
  for (const s of [-1, 1]) {
    // Going round with the hall on the left, seen from above; the door of each gable takes the place of a post.
    side(s * -85, s * 13.8, s * -42.5, s * 23, 8, () => true);
    side(s * -42.5, s * 23, s * -15, s * 23, 5, () => true);
    side(s * 15, s * 23, s * 42.5, s * 23, 5, () => true);
    side(s * 42.5, s * 23, s * 85, s * 13.8, 8, () => true);
    side(s * 85, s * 13.8, s * 85, s * -13.8, 5, (i) => i !== 2);
  }
  return bays;
}
/** Half the width of a road; earth yards lie a little above the grass they cover, so the two never fight for the same pixels. */
const ROAD = 7, OVERLAY = 0.05;

/** Outline of a longhouse: walls bowed like the sides of a ship, along (ux, uz). */
const boat = (cx: number, cz: number, length: number, width: number, ux: number, uz: number): Poly =>
  [[-0.5, -0.3], [-0.25, -0.5], [0.25, -0.5], [0.5, -0.3], [0.5, 0.3], [0.25, 0.5], [-0.25, 0.5], [-0.5, 0.3]]
    .flatMap(([a, b]) => [cx + a * length * ux - b * width * uz, cz + a * length * uz + b * width * ux]);
/** Rectangle with its width along (ux, uz). */
const turned = (cx: number, cz: number, width: number, depth: number, ux: number, uz: number): Poly =>
  [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].flatMap(([a, b]) => [cx + a * width * ux - b * depth * uz, cz + a * width * uz + b * depth * ux]);
/** Turn of a model whose front looks along (nx, nz). */
const facing = (nx: number, nz: number) => Math.atan2(-nx, -nz);
const square = (x: number, z: number, size: number) => rect(x - size / 2, z - size / 2, x + size / 2, z + size / 2);

export function buildAsgard(k: Kit) {
  const { rnd, range, pick, solids: s } = k, yard = CURB + OVERLAY;

  /** Solids a person would bump into, by cells of 32 m; catches up with what was built since the last question. */
  const cells = new Map<number, number[]>();
  let seen = 0;
  const cell = (v: number) => Math.floor(v / 32) + 64;
  /** Whether the way from a to b has nothing between knee and head height, with m metres to spare on every side. */
  function free(ax: number, az: number, bx: number, bz: number, m: number) {
    for (; seen < s.length; seen += 6) {
      if (s[seen + 1] > 2 || s[seen + 4] < 0.6) continue;
      for (let i = cell(s[seen]); i <= cell(s[seen + 3]); i++) for (let j = cell(s[seen + 2]); j <= cell(s[seen + 5]); j++) {
        const list = cells.get(i * 128 + j);
        if (list) list.push(seen); else cells.set(i * 128 + j, [seen]);
      }
    }
    const x0 = Math.min(ax, bx) - m, x1 = Math.max(ax, bx) + m, z0 = Math.min(az, bz) - m, z1 = Math.max(az, bz) + m;
    for (let i = cell(x0); i <= cell(x1); i++) for (let j = cell(z0); j <= cell(z1); j++) for (const o of cells.get(i * 128 + j) ?? []) {
      if (s[o] < x1 && s[o + 3] > x0 && s[o + 2] < z1 && s[o + 5] > z0 && crosses(k.shapes.get(o) ?? rect(s[o], s[o + 2], s[o + 3], s[o + 5]), ax, az, bx, bz, m)) return false;
    }
    return true;
  }
  /** Same, for a rectangle with its width along (ux, uz) that also has to stay off the roads and their edges. */
  const room = (x: number, z: number, width: number, depth: number, ux: number, uz: number, m: number) => {
    const reach = Math.max(0, width / 2 - depth / 2), [x0, z0, x1, z1] = bounds(turned(x, z, width, depth, ux, uz));
    return Math.min(Math.max(x0, -x1), Math.max(z0, -z1)) > ROAD + 4 && free(x - ux * reach, z - uz * reach, x + ux * reach, z + uz * reach, depth / 2 + m);
  };
  /** Sets down an object looking along (nx, nz), if there is room for it. */
  function stand(kind: keyof typeof SIZE, x: number, z: number, nx = 0, nz = 0, tint?: number) {
    const turn = nx || nz ? facing(nx, nz) : rnd() * 6.283, ux = Math.cos(turn), uz = -Math.sin(turn), [w, d, h] = SIZE[kind];
    if (!(w < d ? room(x, z, d, w, -uz, ux, 0.2) : room(x, z, w, d, ux, uz, 0.2))) return false;
    k.put(kind, x, z, CURB, turn, 1, tint);
    k.block(turned(x, z, w, d, ux, uz), CURB, CURB + h);
    return true;
  }
  /** Scatters up to n objects within reach of a point. */
  const scatter = (kind: keyof typeof SIZE, x: number, z: number, reach: number, n: number) => {
    for (let i = 0; i < n * 5 && n; i++) if (stand(kind, x + range(-reach, reach), z + range(-reach, reach))) n--;
  };
  const stroll = (x0: number, z0: number, x1: number, z1: number, y: number) => {
    const ok = Math.hypot(x1 - x0, z1 - z0) > 4 && free(x0, z0, x1, z1, 0.5);
    if (ok) k.strolls.push({ x0, z0, x1, z1, y });
    return ok;
  };
  /** n people who wander about a rectangle. */
  const wander = (x: number, z: number, w: number, d: number, n: number, y: number) => {
    for (let i = 0; i < n * 8 && n; i++) if (stroll(x + range(-w, w), z + range(-d, d), x + range(-w, w), z + range(-d, d), y)) n--;
  };
  /** n people who come up to a point and stop at a distance r from it, all round or on the side it looks to. */
  const gather = (x: number, z: number, r: number, n: number, y: number, nx = 0, nz = 0) => {
    const spread = nx || nz ? 0.7 : 3.1416, middle = Math.atan2(nz, nx);
    for (let i = 0; i < n * 8 && n; i++) {
      const a = middle + range(-spread, spread), far = r + range(5, 13);
      const x1 = x + Math.cos(a) * r, z1 = z + Math.sin(a) * r;
      if (k.strolls.every((o) => Math.hypot(o.x1 - x1, o.z1 - z1) > 0.9) && stroll(x + Math.cos(a) * far, z + Math.sin(a) * far, x1, z1, y)) n--;
    }
  };
  const doorAt = (x: number, z: number, nx: number, nz: number, scale = 1) => k.put('doors', x, z, CURB, facing(nx, nz), scale);

  /** Low timber walls under a steep roof of shingles or turf. */
  function longhouse(cx: number, cz: number, length: number, width: number, ux: number, uz: number) {
    const turf = rnd() < 0.3;
    k.solid(boat(cx, cz, length, width, ux, uz), CURB, CURB + 3.2, STYLE.timber, pick(TAR));
    k.tapered(boat(cx, cz, length + 1.5, width + 1.8, ux, uz), CURB + 3.2, CURB + 3.2 + width * 0.62, turf ? STYLE.turf : STYLE.shingle, pick(turf ? TURF : SHINGLE), 0.06, [ux, uz, 0.86]);
  }
  /** Stave hall: timber storeys that step in under skirt roofs, up to a spire with a golden vane. */
  function stave(cx: number, cz: number, size: number) {
    const wood = pick(TAR), roof = pick(SHINGLE);
    let s = size, y = CURB;
    for (let i = 0; i < 4; i++) {
      const wall = size * (i ? 0.16 : 0.22), next = s * 0.68, rise = (s - next) * 0.75;
      k.solid(square(cx, cz, s), y, y + wall, STYLE.timber, wood);
      k.tapered(square(cx, cz, s + 2), y + wall, y + wall + rise, STYLE.shingle, roof, next / (s + 2));
      y += wall + rise;
      s = next;
    }
    k.tapered(square(cx, cz, s), y, y + s * 2.4, STYLE.shingle, roof, 0.04);
    k.solid(regular(cx, cz, 0.35, 4), y + s * 2.4, y + s * 2.4 + 4, STYLE.metal, GOLD);
  }
  // The buildings below have their front towards (-uz, ux).
  /** Small house with firewood by the gable and a barrel at the door. */
  function house(x: number, z: number, length: number, width: number, ux: number, uz: number) {
    const turf = rnd() < 0.55, wall = range(2.3, 2.8), nx = -uz, nz = ux, front = width / 2;
    k.solid(turned(x, z, length, width, ux, uz), CURB, CURB + wall, STYLE.timber, pick(TAR));
    k.tapered(turned(x, z, length + 1, width + 1.5, ux, uz), CURB + wall, CURB + wall + width * range(0.6, 0.8), turf ? STYLE.turf : STYLE.shingle, pick(turf ? TURF : SHINGLE), 0.05, [ux, uz, 0.97]);
    doorAt(x + nx * front, z + nz * front, nx, nz);
    if (rnd() < 0.4) k.put('smoke', x, z, CURB + wall + width * 0.55, undefined, 0.6);
    const side = pick([-1, 1]), gable = side * (length / 2 + 0.9);
    stand('wood', x + ux * gable, z + uz * gable, ux * side, uz * side);
    stand('barrels', x + ux * 1.9 + nx * (front + 0.6), z + uz * 1.9 + nz * (front + 0.6));
  }
  /** Storehouse raised on posts, out of reach of mice and damp. */
  function granary(x: number, z: number, size: number, ux: number, uz: number) {
    const wood = pick(TAR), o = size * 0.36, w = size + 0.5;
    for (const a of [-o, o]) for (const b of [-o, o]) k.solid(turned(x + a * ux - b * uz, z + a * uz + b * ux, 0.5, 0.5, ux, uz), CURB, CURB + 1.3, STYLE.plain, 0x7b776f);
    k.solid(turned(x, z, size, size, ux, uz), CURB + 1.3, CURB + 1.6, STYLE.timber, TAR[3]);
    k.solid(turned(x, z, w, w, ux, uz), CURB + 1.6, CURB + 4.4, STYLE.timber, wood);
    k.tapered(turned(x, z, w + 1.6, w + 1.6, ux, uz), CURB + 4.4, CURB + 4.4 + size * 0.8, STYLE.shingle, pick(SHINGLE), 0.05, [ux, uz, 0.97]);
    k.put('doors', x - uz * w / 2, z + ux * w / 2, CURB + 1.65, facing(-uz, ux), 0.8);
  }
  /** Roof on posts, walled at the back and the sides: a smithy or a stable. */
  function shed(x: number, z: number, length: number, width: number, ux: number, uz: number) {
    const wood = pick(TAR), at = (a: number, b: number, w: number, d: number) => turned(x + a * ux - b * uz, z + a * uz + b * ux, w, d, ux, uz);
    k.solid(at(0, 0.15 - width / 2, length, 0.3), CURB, CURB + 2.7, STYLE.timber, wood);
    for (const s of [-1, 1]) k.solid(at(s * (length / 2 - 0.15), 0.15, 0.3, width - 0.3), CURB, CURB + 2.7, STYLE.timber, wood);
    for (let a = -length / 2 + 4; a < length / 2 - 2; a += 4) k.solid(at(a, width / 2 - 0.2, 0.3, 0.3), CURB, CURB + 2.7, STYLE.timber, wood);
    k.tapered(turned(x, z, length + 1.2, width + 1.6, ux, uz), CURB + 2.7, CURB + 2.7 + width * 0.55, STYLE.shingle, pick(SHINGLE), 0.05, [ux, uz, 0.97]);
  }
  function smithy(x: number, z: number, ux: number, uz: number) {
    const at = (a: number, b: number): [number, number] => [x + a * ux - b * uz, z + a * uz + b * ux];
    shed(x, z, 10, 6.5, ux, uz);
    k.solid(turned(...at(-3, -2), 2, 1.6, ux, uz), CURB, CURB + 8.2, STYLE.plain, 0x6f6a62);
    stand('fires', ...at(-3, 0));
    stand('anvils', ...at(0.3, 0.2), -uz, ux);
    stand('spears', ...at(3, -2.2), -uz, ux);
    stand('barrels', ...at(6.2, 2));
    stand('shields', ...at(3, 5.5), -uz, ux);
    k.put('smoke', ...at(-3, -2), CURB + 8);
    gather(...at(0.3, 0.6), 1.6, 1, CURB, -uz, ux);
  }
  /** Fence along a line, in lengths of 3 m. */
  function fence(ax: number, az: number, bx: number, bz: number) {
    const n = Math.round(Math.hypot(bx - ax, bz - az) / 3), ux = (bx - ax) / (n * 3), uz = (bz - az) / (n * 3);
    if (n < 1 || !free(ax, az, bx, bz, 0.2)) return;
    for (let i = 0; i < n; i++) k.put('fences', ax + ux * (i * 3 + 1.5), az + uz * (i * 3 + 1.5), CURB, Math.atan2(-uz, ux));
    k.block(turned((ax + bx) / 2, (az + bz) / 2, n * 3, 0.2, ux, uz), CURB, CURB + 1.1);
  }
  /** Stable with a fenced paddock behind it. */
  function stable(x: number, z: number, ux: number, uz: number) {
    const at = (a: number, b: number): [number, number] => [x + a * ux - b * uz, z + a * uz + b * ux];
    shed(x, z, 16, 6.5, ux, uz);
    for (const a of [-4, 0, 4]) k.solid(turned(...at(a, -1), 0.2, 4, ux, uz), CURB, CURB + 1.5, STYLE.timber, TAR[1]);
    fence(...at(-7.5, -4), ...at(-7.5, -19));
    fence(...at(-7.5, -19), ...at(7.5, -19));
    fence(...at(7.5, -19), ...at(7.5, -7));
    stand('hay', ...at(-4, -14));
    stand('carts', ...at(10.5, 2), -uz, ux);
    wander(...at(0, -10), 6, 6, 2, CURB);
  }
  /** Lookout with a flat deck, which is also where deliveries land. */
  const watchtower = (x: number, z: number, height: number, size = 10) => k.solid(square(x, z, size), CURB, CURB + height, STYLE.timber, pick(TAR));

  // --- Ground: four meadows between the plank roads, the grove in the north, a stone shore all round.
  const street = (p: Poly, along: Street['along'], from = 0, to = 0) => {
    const q = intersect(p, INNER);
    if (q.length) k.streets.push({ p: q, along, mid: 0, width: along === 'crossing' ? 0 : ROAD * 2, from, to });
  };
  const [, , shoreX, shoreZ] = bounds(INNER);
  street(rect(-ROAD, PARK.z1, ROAD, -60), 'z', PARK.z1, -60);
  street(rect(-ROAD, 60, ROAD, 1200), 'z', 60, shoreZ);
  street(rect(-600, -ROAD, -110, ROAD), 'x', -shoreX, -110);
  street(rect(110, -ROAD, 600, ROAD), 'x', 110, shoreX);
  for (const p of [rect(-ROAD, -60, ROAD, 60), rect(-110, -ROAD, -ROAD, ROAD), rect(ROAD, -ROAD, 110, ROAD)]) street(p, 'crossing');
  for (const sx of [-1, 1]) {
    k.ground(clip(clip(INNER, -sx, 0, -ROAD), 0, -1, -ROAD), GROUND.lawn);
    const north = clip(clip(INNER, -sx, 0, -ROAD), 0, 1, -ROAD);
    k.ground(clip(north, 0, -1, -PARK.z1), GROUND.lawn);
    k.ground(clip(clip(north, 0, 1, PARK.z1), -sx, 0, -PARK.x1), GROUND.lawn);
  }
  k.ground(intersect(rect(PARK.x0, -1200, PARK.x1, PARK.z0), INNER), GROUND.lawn);
  planes(COAST).forEach((_, i) => {
    const j = (i * 2 + 2) % COAST.length;
    k.ground([COAST[i * 2], COAST[i * 2 + 1], COAST[j], COAST[j + 1], INNER[j], INNER[j + 1], INNER[i * 2], INNER[i * 2 + 1]], GROUND.promenade);
  });

  // --- Valhalla on the plain of Idavoll: the greatest hall, its roof laid with golden shields.
  k.ground(rect(-112, -62, 112, 62), GROUND.plaza, yard);
  k.solid(boat(0, 0, 170, 46, 1, 0), CURB, 15, STYLE.timber, 0x4a3320);
  k.tapered(boat(0, 0, 174, 50, 1, 0), 15, 49, STYLE.shield, GOLD, 0.05, [1, 0, 0.9]);
  // A dragon rears from each end of the ridge: scenery.ts draws it, these are the solids of its neck and head.
  for (const s of [-1, 1]) {
    rnd(); // the draw of the spike that stood here, so everything after it stays where it was
    const reach = (from: number, to: number, half: number) => rect(Math.min(s * from, s * to), -half, Math.max(s * from, s * to), half);
    k.block(reach(RIDGE.x - 2, RIDGE.x + 6.5, 1.6), RIDGE.y - 2, RIDGE.y + 13);
    k.block(reach(RIDGE.x + 2, RIDGE.x + 14, 2), RIDGE.y + 13, RIDGE.y + 18.5);
  }
  // The portals and the posts along the wall, also drawn by scenery.ts. They end before the ground where people walk (z = 30).
  for (const s of [-1, 1]) {
    const { wall, columns, out, half, beam, gable } = PORTAL;
    const reach = (x0: number, x1: number, from: number, to: number) => rect(x0, Math.min(s * (wall + from), s * (wall + to)), x1, Math.max(s * (wall + from), s * (wall + to)));
    for (let i = 0; i < 3; i++) k.block(reach(-15 + 0.45 * i, 15 - 0.45 * i, 0, 6.4 - 0.45 * i), CURB, CURB + 0.2 * (i + 1));
    for (const x of columns) for (const side of [-x, x]) k.block(reach(side - half, side + half, out - half, out + half), CURB, beam);
    for (const side of [-1, 1]) k.block(reach(Math.min(side * 3.9, side * 7), Math.max(side * 3.9, side * 7), 3.4, 4.9), CURB + 12.7, beam);
    k.block(reach(-14.4, 14.4, 0, 5.2), beam, beam + 1.7);
    // Layers under 1.9 m: the map of far shadows would take thicker ones for walls down to the ground and darken the front.
    const steps = 12, rise = (gable.y1 - gable.y0) / steps;
    for (let i = 0; i < steps; i++) {
      const w = gable.half * (1 - (i + 0.5) / steps);
      k.block(reach(-w, w, -13, gable.front), gable.y0 + rise * i, gable.y0 + rise * (i + 1));
    }
    for (let i = 0; i < 6; i++) k.block(reach(i < 4 ? -3.2 : -6.4, i < 4 ? 3.2 : 6.4, 6, 7.4), gable.y1 + 1.8 * i, gable.y1 + 1.8 * (i + 1));
  }
  for (const { x, z, nx, nz, post } of valhallaBays()) if (post) k.block(turned(x + nx * 0.4, z + nz * 0.4, 1.1, 0.8, nz, -nx), CURB, 13.6);
  for (const s of [-1, 1]) {
    doorAt(s * 85, 0, s, 0, 3.4);
    for (const x of [-26, 26]) doorAt(x, s * 23, 0, s, 2.4);
    for (let i = -5; i <= 5; i++) if (i) stand('banners', i * 17, s * 34, 0, s, CLOTH[Math.abs(i) % CLOTH.length]);
    for (const x of [-60, -40, 40, 60]) stand(Math.abs(x) > 50 ? 'shields' : 'spears', x, s * 25.5, 0, s);
    for (const x of [-1, 1]) {
      stand('fires', x * 18, s * 48);
      stand('fires', x * 98, s * 20);
      stand('runes', x * 13, s * 60, 0, s);
      stand('runes', x * 108, s * 13, x, 0);
      gather(x * 18, s * 48, 1.9, 5, yard);
      gather(x * 98, s * 20, 1.9, 4, yard);
    }
    wander(0, s * 45, 105, 15, 26, yard);
    wander(s * 98, 0, 12, 40, 8, yard);
  }

  // --- The rampart of turf with its palisade, open at four gates between lookouts.
  const { radius, half, height } = RING;
  for (let i = 0; i < 120; i++) {
    if (i % 30 === 0) continue;
    const a0 = ((i - 0.5) * Math.PI) / 60, a1 = ((i + 0.5) * Math.PI) / 60, mid = (i * Math.PI) / 60;
    const arc = (r0: number, r1: number) => [r0 * Math.cos(a0), r0 * Math.sin(a0), r1 * Math.cos(a0), r1 * Math.sin(a0), r1 * Math.cos(a1), r1 * Math.sin(a1), r0 * Math.cos(a1), r0 * Math.sin(a1)];
    k.tapered(arc(radius - half, radius + half), CURB, CURB + height, STYLE.turf, pick(TURF), 0.5, [-Math.sin(mid), Math.cos(mid), 1]);
    k.solid(arc(radius + 2, radius + 3.4), CURB + height, CURB + height + 3, STYLE.timber, TAR[0]);
  }
  for (const [gx, gz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (const s of [-16, 16]) watchtower(gx * radius + gz * s, gz * radius + gx * s, 14);
    k.solid(gx ? rect(gx * radius - 2, -11, gx * radius + 2, 11) : rect(-11, gz * radius - 2, 11, gz * radius + 2), 9.5, 11.5, STYLE.timber, TAR[1]);
  }

  // --- Inside: squares of four longhouses round a yard, and in each quarter the stave hall of a god.
  const yards: number[][] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [i, j] of [[110, 110], [110, 220], [220, 110], [220, 220], [110, 330], [330, 110]]) {
    const x = sx * i, z = sz * j;
    k.ground(square(x, z, 94), GROUND.plaza, yard);
    yards.push([x, z]);
    if (i === 220 && j === 220) { stave(x, z, range(40, 50)); continue; }
    for (const s of [-1, 1]) { longhouse(x, z + s * 38, 62, 13, 1, 0); longhouse(x + s * 38, z, 62, 13, 0, 1); }
    watchtower(x, z, range(9, 15), 14); // wide enough for deliveries to find it
    // The life of the yard: hearths and a well near the tower, stores and firewood along the walls.
    for (const s of [-1, 1]) {
      const a = pick([-1, 1]) * 12;
      doorAt(x + a, z + s * 31.5, 0, -s, 1.15);
      doorAt(x + s * 31.5, z + a, -s, 0, 1.15);
      k.put('smoke', x + a, z + s * 38, CURB + 10.5, undefined, 0.8);
      stand('wood', x - a, z + s * 30.4, 0, -s);
      stand('wood', x + s * 30.4, z - a, -s, 0);
      stand(pick(['shields', 'spears', 'fish']), x + s * 28.5, z - a * 0.3, -s, 0);
      stand('barrels', x + a + 2.2, z + s * 30.8);
      stand('barrels', x + a + 3.1, z + s * 30.8);
      stand('fires', x + s * 16, z + a);
      gather(x + s * 16, z + a, 1.9, 4, yard);
      stand('banners', x + s * 7, z + 8, 0, 1, pick(CLOTH));
    }
    stand('wells', x + pick([-15, 15]), z);
    for (const kind of ['crates', 'carts', 'hay', 'fish'] as const) scatter(kind, x, z, 25, kind === 'crates' ? 2 : 1);
    wander(x, z, 28, 28, 9, yard);
  }

  // Along the roads: the market where they meet before Valhalla, then houses, storehouses, smithies and stables.
  const turnOf = (j: number, i: number) => ['house', 'granary', 'house', 'smithy', 'house', 'stable', 'house', 'house', 'granary', 'house', 'smithy', 'house'][(j * 5 + i) % 12];
  [[0, 1, 74], [0, -1, 74], [1, 0, 124], [-1, 0, 124]].forEach(([dx, dz, from], j) => {
    for (const s of [-1, 1]) {
      // (cx, cz) leads away from the road; every front looks back at it.
      const cx = -dz * s, cz = dx * s, ux = -cz, uz = cx;
      const at = (t: number, o: number): [number, number] => [dx * t + cx * o, dz * t + cz * o];
      const market = j ? from + 14 : 146;
      for (let t = from; t < market; t += 7) for (const o of j ? [16] : [16, 31]) {
        const back = o > 20 ? -1 : 1, [x, z] = at(t, o);
        if (!stand('stalls', x, z, -cx * back, -cz * back, pick(CLOTH))) continue;
        gather(x, z, 2.3, 2, CURB, -cx * back, -cz * back);
        stand(pick(['barrels', 'crates']), ...at(t + 3.2, o + back * 1.5), -cx, -cz);
      }
      if (!j) {
        scatter('carts', ...at(110, 45), 14, 2);
        stand('fires', ...at(112, 24));
        gather(...at(112, 24), 1.9, 5, CURB);
        for (const t of [72, 150]) stand('banners', ...at(t, 13), dx, dz, pick(CLOTH));
        const [x, z] = at(110, 24);
        wander(x, z, 14, 38, 16, CURB);
      }
      for (let t = market + 12, i = 0; t < 396; t += 21, i++) {
        const kind = turnOf(j * 2 + (s > 0 ? 1 : 0), i), [x, z] = at(t, 21);
        if (kind === 'house') house(x, z, range(9, 13), range(5.5, 7), ux, uz);
        else if (kind === 'smithy') smithy(x, z, ux, uz);
        else if (kind === 'stable') stable(x, z, ux, uz);
        else { granary(...at(t - 4, 20), range(4, 5), ux, uz); granary(...at(t + 4, 20), range(4, 5), ux, uz); scatter('crates', ...at(t, 14.5), 3, 1); }
        wander(...at(t, 32), 10, 10, 2, CURB);
        if (i % 3 === 1) { const [wx, wz] = at(t + 10, 36); if (stand('wells', wx, wz)) gather(wx, wz, 1.9, 2, CURB); }
        if (i % 4 === 2) stand('runes', ...at(t + 10.5, 13), -cx, -cz);
      }
    }
  });
  // Cottages fill what is left inside the wall, set round the ring and facing the middle.
  for (let i = 0; i < 1600; i++) {
    const x = range(-400, 400), z = range(-400, 400), r = Math.hypot(x, z), length = range(8, 12), width = range(5, 6.5);
    if (r > 404 || r < 125 || yards.some(([a, b]) => Math.max(Math.abs(x - a), Math.abs(z - b)) < 50) || !room(x, z, length, width, -z / r, x / r, 2.6)) continue;
    house(x, z, length, width, -z / r, x / r);
    if (rnd() < 0.5) scatter(pick(['hay', 'crates', 'fish', 'carts']), x, z, 11, 1);
    if (rnd() < 0.6) wander(x, z, 14, 14, 1, CURB);
  }

  // --- Outside: farmsteads, birch and ash woods, standing stones.
  const inGrove = (x: number, z: number, m: number) => x > PARK.x0 - m && x < PARK.x1 + m && z < PARK.z1 + m;
  const land = inset(INNER, 28), farms: number[][] = [];
  for (let i = 0; i < 700 && farms.length < 60; i++) {
    const x = range(-540, 540), z = range(-1140, 1130);
    if (!contains(land, x, z) || Math.hypot(x, z) < radius + 45 || Math.min(Math.abs(x), Math.abs(z)) < 30 || inGrove(x, z, 25)) continue;
    if (farms.some(([fx, fz]) => Math.max(Math.abs(fx - x), Math.abs(fz - z)) < 46)) continue;
    const a = rnd() * 3.1416;
    farms.push([x, z]);
    k.ground(square(x, z, 40), GROUND.plaza, yard);
    const ux = Math.cos(a), uz = Math.sin(a), width = range(7, 9.5), n = farms.length;
    longhouse(x, z, range(20, 26), width, ux, uz);
    doorAt(x - uz * width / 2, z + ux * width / 2, -uz, ux);
    if (n % 2) k.put('smoke', x, z, CURB + 7, undefined, 0.7);
    // An outbuilding, fences with a way in on two sides, and what a farm needs.
    for (let j = 0, built = 0; j < 30 && !built; j++) {
      const hx = x + range(-14, 14), hz = z + range(-14, 14), size = n % 3 === 1 ? 4.4 : 6;
      if (!room(hx, hz, size + 3, size + 1, ux, uz, 1.8)) continue;
      if (n % 3 === 1) granary(hx, hz, size, ux, uz); else if (n % 3) house(hx, hz, 7.5, 5, ux, uz); else shed(hx, hz, 8, 5, ux, uz);
      built = 1;
    }
    for (const s of [-1, 1]) {
      fence(x - 18, z + s * 18.5, x + 18, z + s * 18.5);
      fence(x + s * 18.5, z - 18, x + s * 18.5, z - 6);
      fence(x + s * 18.5, z + 6, x + s * 18.5, z + 18);
    }
    for (const kind of ['hay', 'carts', 'wood', 'barrels', pick<keyof typeof SIZE>(['wells', 'fish', 'crates'])] as const) scatter(kind, x, z, 16, 1);
    wander(x, z, 16, 16, 3, yard);
  }

  // --- The shore: jetties with longships, boathouses open to the water, fish hung to dry.
  for (const [x, z, nx, nz] of [[-575, 0, -1, 0], [0, 1165, 0, 1], [-575, -420, -1, 0], [-575, 330, -1, 0], [575, -330, 1, 0], [575, 300, 1, 0]]) {
    // a runs along the shore, b out to sea.
    const ux = nz, uz = -nx, at = (a: number, b: number): [number, number] => [x + a * ux + b * nx, z + a * uz + b * nz];
    k.solid(turned(...at(0, 20), 5, 40, ux, uz), CURB - 0.5, CURB, STYLE.timber, TAR[1]);
    for (const a of [-2.7, 2.7]) for (let b = 4; b <= 40; b += 9) k.solid(turned(...at(a, b), 0.45, 0.45, ux, uz), -4, 1.2, STYLE.timber, TAR[3]);
    for (const [a, b] of [[-6.5, 20], [6.5, 24], [-24, 14], [25, 16]]) {
      const [sx, sz] = at(a, b);
      k.put('ships', sx, sz, SEA_LEVEL, facing(nx, nz), range(0.85, 1.05), pick(CLOTH));
      k.block(boat(sx, sz, 20, 4.4, nx, nz), SEA_LEVEL, SEA_LEVEL + 0.45);
      k.block(turned(sx, sz, 0.4, 0.4, ux, uz), SEA_LEVEL, SEA_LEVEL + 9.5);
    }
    for (const s of [-1, 1]) for (const o of [17, 29]) {
      const wood = pick(TAR);
      for (const w of [-3.6, 3.6]) k.solid(turned(...at(s * o + w, -11.5), 0.4, 16, ux, uz), CURB, CURB + 2.6, STYLE.timber, wood);
      k.solid(turned(...at(s * o, -19.3), 6.8, 0.4, ux, uz), CURB, CURB + 2.6, STYLE.timber, wood);
      k.tapered(turned(...at(s * o, -11.5), 17, 9.2, nx, nz), CURB + 2.6, CURB + 8, STYLE.shingle, pick(SHINGLE), 0.05, [nx, nz, 0.95]);
      stand('boats', ...at(s * o, -9), nx, nz);
    }
    for (const s of [-1, 1]) {
      stand('fish', ...at(s * 40, -6), nx, nz);
      stand('fish', ...at(s * 46, -9), nx, nz);
      stand('boats', ...at(s * 37, -14), nx, nz);
      stand('barrels', ...at(s * 11.7, -4));
      stand('crates', ...at(s * 11.7, -7), -nx, -nz);
      stand('fires', ...at(s * 40, -15));
      gather(...at(s * 40, -15), 1.9, 3, CURB);
      stroll(...at(s * 1.2, -8), ...at(s * 1.2, 38), CURB);
      stroll(...at(s * 0.5, 34), ...at(s * 2, 12), CURB);
      wander(...at(s * 22, -1.5), nx ? 1 : 24, nx ? 24 : 1, 4, CURB);
    }
  }
  for (let i = 0; i < 5200; i++) {
    const x = range(-560, 560), z = range(-1160, 1150), r = Math.hypot(x, z);
    if (!contains(INNER, x, z) || Math.abs(r - radius) < half + 6 || Math.min(Math.abs(x), Math.abs(z)) < ROAD + 3 || inGrove(x, z, 0)) continue;
    // Thick woods outside the wall, a few trees along its inner side.
    if (r < radius ? r < radius - 40 || rnd() < 0.8 || !free(x, z, x, z, 2.5) : farms.some(([fx, fz]) => Math.hypot(fx - x, fz - z) < 24)) continue;
    if (rnd() < 0.03) {
      const scale = range(1, 2.4);
      k.put('rocks', x, z, CURB - 0.2, undefined, scale);
      k.block(square(x, z, scale * 2), CURB, CURB + scale * 0.75);
    } else k.put('trees', x, z, CURB, undefined, range(0.7, 1.5));
  }

  // --- The sacred grove with the well, and Yggdrasil, the ash that holds the worlds.
  k.ground(rect(PARK.x0, PARK.z0, PARK.x1, PARK.z1), GROUND.park);
  const { x: tx, z: tz, top } = YGGDRASIL;
  for (let i = 0; i < 2300; i++) {
    const x = range(PARK.x0 + 5, PARK.x1 - 5), z = range(PARK.z0 + 5, PARK.z1 - 5);
    if (Math.hypot(x - tx, z - tz) < 42 || pathDistance(x, z) < 3.4 || Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) < 1.08 || rnd() < 0.3) continue;
    k.put('trees', x, z, CURB, undefined, range(0.75, 1.4));
  }
  k.tapered(regular(tx, tz, 16, 10), CURB, 55, STYLE.timber, BARK, 0.6);
  k.tapered(regular(tx, tz, 9.6, 10), 55, top, STYLE.timber, BARK, 0.45);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.0944 + 0.5, ux = Math.cos(a), uz = Math.sin(a);
    k.tapered(boat(tx + ux * 22, tz + uz * 22, 46, 13, ux, uz), CURB, 9, STYLE.timber, BARK, 0.25, [ux, uz, 0.9]);
  }
  // Its crown is made of whole trees, whose trunks read as boughs.
  for (let i = 0; i < 150; i++) {
    const a = rnd() * 6.2832, r = Math.sqrt(rnd()) * 105;
    k.put('trees', tx + Math.cos(a) * r, tz + Math.sin(a) * r, top + 20 - r * 0.4 - range(0, 50), undefined, range(7, 12));
  }

  // --- Bifröst runs out to sea, to Himinbjörg where the watchman of the gods lives.
  k.ground(rect(BIFROST.x0, -BIFROST.half, BIFROST.x1, BIFROST.half), GROUND.promenade);
  k.ground(regular(BIFROST.x, 0, BIFROST.radius, 16), GROUND.promenade);
  stave(BIFROST.x, 0, 30);

  // Whoever ended up with something built across their path stays home.
  k.strolls.splice(0, Infinity, ...k.strolls.filter((o) => free(o.x0, o.z0, o.x1, o.z1, 0.45)));
}
