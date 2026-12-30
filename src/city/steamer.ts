// The ship with nobody in it: a white steamer with three decks, every light on and the table laid. She lies alongside a pier of Porto Áureo while the seventh season lasts.
import * as THREE from 'three';
import { box, merge, part } from './props.ts';

/** Where she can lie: the middle of the ship. Her bow looks at -X, and the pier is on her -Z side. */
export const BERTHS = [{ x: -627, z: -162 }, { x: 624, z: 208 }] as const;
const LONG = 84, BEAM = 13, WATER = -1.4, DECK = 3.4, STOREY = 2.9;
const DECKS = [[62, 10.4, 3], [48, 9, 1], [26, 7.4, 1]] as const; // length, width and how far aft the middle of each storey is
/** Six numbers for each box of a ship at a berth: x0 y0 z0 x1 y1 z1. */
export const hulls = ({ x, z }: { x: number; z: number }) => [
  [x - LONG / 2 + 6, -9, z - BEAM / 2, x + LONG / 2 - 2, DECK, z + BEAM / 2],
  ...DECKS.map(([long, wide, aft], i) => [x + aft - long / 2, DECK + i * STOREY, z - wide / 2, x + aft + long / 2, DECK + (i + 1) * STOREY, z + wide / 2]),
];

/** The ship, around the origin: what is painted, and what shines, which can blink. */
export function buildSteamer() {
  const WHITE = 0xf4f0e6, GOLD = 0xe6b451, NAVY = 0x24365c, WOOD = 0x9a6a42, matte: [number, number, number, number] = [0.6, 0, 0, 0], metal: [number, number, number, number] = [0.35, 0.6, 0, 0], h = LONG / 2, b = BEAM / 2;
  // The hull seen from above: a long bow, a round stern.
  const half = [[-h + 8, b * 0.52], [-h + 18, b * 0.88], [-h + 28, b], [h - 12, b], [h - 4, b * 0.75], [h, b * 0.3]];
  const plan = (k: number, stretch: number) => new THREE.Shape([[-h - stretch, 0], ...half, ...half.map(([x, y]) => [x, -y]).reverse()].map(([x, y]) => new THREE.Vector2(x * (x < 0 ? 1 : k), y * k)));
  const slab = (low: number, high: number, k: number, stretch: number, hex: number) => part(new THREE.ExtrudeGeometry(plan(k, stretch), { depth: high - low, bevelEnabled: false }).rotateX(-Math.PI / 2), hex, matte, 0, low, 0);
  const paint: THREE.BufferGeometry[] = [slab(-6, WATER + 0.7, 0.94, -2.5, 0xa8322c), slab(WATER + 0.7, 1.7, 0.98, 0, NAVY), slab(1.7, 2.1, 1.01, 1, GOLD), slab(2.1, DECK, 1, 1.6, WHITE), slab(DECK, DECK + 0.12, 0.96, 0.6, WOOD)];
  const lights: THREE.BufferGeometry[] = [], lamp = (geometry: THREE.BufferGeometry, x: number, y: number, z: number) => { const g = geometry.index ? geometry.toNonIndexed() : geometry; g.deleteAttribute('uv'); lights.push(g.translate(x, y, z)); };
  DECKS.forEach(([long, wide, aft], i) => {
    const y = DECK + i * STOREY;
    paint.push(box(long, STOREY - 0.2, wide, WHITE, matte, aft, y + STOREY / 2 - 0.1, 0), box(long + 2.4, 0.22, wide + 2.2, i === 2 ? GOLD : WOOD, matte, aft, y + STOREY - 0.05, 0));
    for (let x = -long / 2 + 1.8; x < long / 2 - 1; x += 2.6) for (const s of [1, -1]) {
      lamp(new THREE.BoxGeometry(1.35, 1.25, 0.12), aft + x, y + 1.45, s * (wide / 2 + 0.03));
      if (i < 2 && Math.round(x) % 2 === 0) paint.push(box(0.12, STOREY, 0.12, GOLD, metal, aft + x + 1.3, y + STOREY / 2, s * (wide / 2 + 0.95)));
    }
    for (const s of [1, -1]) paint.push(box(long + 2.2, 0.08, 0.08, GOLD, metal, aft, y + STOREY + 0.95, s * (wide / 2 + 1)));
    for (let z = -wide / 2 + 1.4; z < wide / 2 - 0.8; z += 2) lamp(new THREE.BoxGeometry(0.12, 1.25, 1.2), aft - long / 2 - 0.03, y + 1.45, z);
  });
  // Portholes, two by two, and the two lamps of the bow, a little too big and a little too gold.
  for (let x = -24; x < 34; x += 5) for (const s of [1, -1]) for (const d of [0, 1.3]) lamp(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 12).rotateX(Math.PI / 2), x + d, 0.55, s * (b * 0.98 + 0.04));
  for (const s of [1, -1]) lamp(new THREE.SphereGeometry(0.85, 14, 10), -h + 7, 2.7, s * 3.05);
  const top = DECK + STOREY * 3;
  paint.push(part(new THREE.CylinderGeometry(1.7, 1.9, 7, 16).rotateZ(-0.12), 0xd8432f, matte, 4, top + 3.2, 0), part(new THREE.CylinderGeometry(1.76, 1.76, 1.3, 16).rotateZ(-0.12), NAVY, matte, 4.45, top + 6.7, 0));
  for (const x of [-30, 34]) paint.push(part(new THREE.CylinderGeometry(0.14, 0.24, 17, 7), WOOD, matte, x, DECK + 8.5, 0));
  // Strings of lamps from the masts to the funnel and to both ends.
  const string = (a: number[], c: number[], n: number, sag: number) => { for (let i = 1; i < n; i++) { const t = i / n; lamp(new THREE.OctahedronGeometry(0.2), a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, 0); } };
  string([-30, DECK + 16.6], [4.4, top + 7], 16, 2); string([4.4, top + 7], [34, DECK + 16.6], 14, 2); string([-h - 1, DECK + 1], [-30, DECK + 16.6], 8, 0.7); string([34, DECK + 16.6], [h, DECK + 1], 8, 0.6);
  // The gangway, with its red carpet, down to the pier.
  paint.push(box(3, 0.16, 7.4, WOOD, matte, -8, 1.72, -b - 2.6, -0.42), box(1.7, 0.18, 7.4, 0xc7262e, matte, -8, 1.76, -b - 2.6, -0.42), box(1.7, 0.06, 6, 0xc7262e, matte, -8, 0.2, -b - 8.6));
  for (const s of [1, -1]) paint.push(box(0.09, 0.09, 7.4, GOLD, metal, -8 + s * 1.5, 2.7, -b - 2.6, -0.42));
  return { paint: merge(paint), lights: merge(lights) };
}
