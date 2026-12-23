// Asgard as the Eddas tell it and as the Viking Age built: a ring fortress of the Trelleborg kind (round rampart, four
// gates, two plank roads crossing, longhouses in squares of four), Valhalla roofed with golden shields on the plain in
// the middle, stave halls with tiered roofs, Yggdrasil by the well in the sacred grove, and Bifröst ending at Himinbjörg.
// It imports layout.ts, which imports this file: nothing here may read those constants outside a function.
import { BIFROST, COAST, CURB, GROUND, INNER, LAKE, PARK, STYLE, pathDistance } from './layout.ts';
import type { Street } from './layout.ts';
import { bounds, clip, contains, inset, intersect, planes, rect, regular } from './polygon.ts';
import type { Poly } from './polygon.ts';

export interface Kit {
  rnd(): number;
  range(a: number, b: number): number;
  pick<T>(list: T[]): T;
  solid(p: Poly, y0: number, y1: number, style: number, color: number): void;
  tapered(p: Poly, y0: number, y1: number, style: number, color: number, taper: number, ridge?: number[]): void;
  ground(p: Poly, style: number, y?: number): void;
  put(kind: 'trees' | 'rocks', x: number, z: number, y?: number, turn?: number, scale?: number): void;
  block(p: Poly, y0: number, y1: number): void;
  streets: Street[];
}

const TAR = [0x3a2a1e, 0x45321f, 0x4f3a26, 0x2f241c];
const SHINGLE = [0x5a4632, 0x6a5238, 0x4a3a2c];
const TURF = [0x5f7a3a, 0x6c8440, 0x52703a];
const GOLD = 0xd8a23a, BARK = 0x4e4034;
/** The rampart: radius to its middle, half its thickness and its height. */
export const RING = { radius: 430, half: 8, height: 8 };
export const YGGDRASIL = { x: 0, z: -560, top: 125 };
/** East end of the ridge of Valhalla; the west one mirrors it. */
export const RIDGE = { x: 78.3, y: 49 };
/** Half the width of a road; earth yards lie a little above the grass they cover, so the two never fight for the same pixels. */
const ROAD = 7, OVERLAY = 0.05;

/** Outline of a longhouse: walls bowed like the sides of a ship, along (ux, uz). */
const boat = (cx: number, cz: number, length: number, width: number, ux: number, uz: number): Poly =>
  [[-0.5, -0.3], [-0.25, -0.5], [0.25, -0.5], [0.5, -0.3], [0.5, 0.3], [0.25, 0.5], [-0.25, 0.5], [-0.5, 0.3]]
    .flatMap(([a, b]) => [cx + a * length * ux - b * width * uz, cz + a * length * uz + b * width * ux]);
const square = (x: number, z: number, size: number) => rect(x - size / 2, z - size / 2, x + size / 2, z + size / 2);

export function buildAsgard(k: Kit) {
  const { rnd, range, pick } = k, yard = CURB + OVERLAY;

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
  /** Lookout with a flat deck, which is also where deliveries land. */
  const watchtower = (x: number, z: number, height: number) => k.solid(square(x, z, 10), CURB, CURB + height, STYLE.timber, pick(TAR));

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
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [i, j] of [[110, 110], [110, 220], [220, 110], [220, 220], [110, 330], [330, 110]]) {
    const x = sx * i, z = sz * j;
    k.ground(square(x, z, 94), GROUND.plaza, yard);
    if (i === 220 && j === 220) { stave(x, z, range(40, 50)); continue; }
    for (const s of [-1, 1]) { longhouse(x, z + s * 38, 62, 13, 1, 0); longhouse(x + s * 38, z, 62, 13, 0, 1); }
    watchtower(x, z, range(9, 15));
  }

  // --- Outside: farmsteads, birch and ash woods, standing stones.
  const inGrove = (x: number, z: number, m: number) => x > PARK.x0 - m && x < PARK.x1 + m && z < PARK.z1 + m;
  const land = inset(INNER, 28), farms: number[][] = [];
  for (let i = 0; i < 400 && farms.length < 46; i++) {
    const x = range(-540, 540), z = range(-1140, 1130);
    if (!contains(land, x, z) || Math.hypot(x, z) < radius + 45 || Math.min(Math.abs(x), Math.abs(z)) < 30 || inGrove(x, z, 25)) continue;
    if (farms.some(([fx, fz]) => Math.hypot(fx - x, fz - z) < 55)) continue;
    const a = rnd() * 3.1416;
    farms.push([x, z]);
    k.ground(square(x, z, 40), GROUND.plaza, yard);
    longhouse(x, z, range(20, 32), range(7, 9.5), Math.cos(a), Math.sin(a));
  }
  for (let i = 0; i < 5200; i++) {
    const x = range(-560, 560), z = range(-1160, 1150), r = Math.hypot(x, z);
    if (!contains(INNER, x, z) || Math.abs(r - radius) < half + 6 || Math.min(Math.abs(x), Math.abs(z)) < ROAD + 3 || inGrove(x, z, 0)) continue;
    // Thick woods outside the wall, a few trees along its inner side.
    if (r < radius ? r < radius - 40 || rnd() < 0.8 : farms.some(([fx, fz]) => Math.hypot(fx - x, fz - z) < 24)) continue;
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
}
