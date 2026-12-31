// The pictures of the book of the Vespeira: the queen of the ships, and the wasps that make paper.
import * as THREE from 'three';
import { dice, strand } from '../missions/bodies/sculpt.ts';
import type { Picture } from './engraving.ts';
import { NOWHERE, PALE, print, ship, skyline } from './island.ts';
import { BLACK, GOLD, GREEN, RED, thing, wasp, WHITE } from './props.ts';
import { actor, DARK, ground, IRON, plain, stage, type At, type Stage } from './studio.ts';

const soft = (color: number) => plain(color, { flatShading: false }), PAPER = soft(0xcfc6b8);
/** A six-sided cell, open to +Z: a tube with walls, `deep` metres long. */
function cell(size: number, deep: number) {
  const corner = (r: number) => Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r)), shape = new THREE.Shape(corner(size));
  shape.holes.push(new THREE.Path(corner(size * 0.82).reverse()));
  return new THREE.ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false });
}
/** Where the cells of a comb go, ring by ring. */
const comb = (rings: number, size: number) => { const out: [number, number, number][] = []; for (let q = -rings; q <= rings; q++) for (let r = Math.max(-rings, -q - rings); r <= Math.min(rings, -q + rings); r++) out.push([q * size * 1.5, (r + q / 2) * size * Math.sqrt(3), Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))]); return out; };
/** A branch of a tree with leaves, across the picture. */
const branch = (s: Stage, line: At[], r: number, seed: number, count = 16) => { s.put(strand(line, [r, r * 0.9, r * 0.6, r * 0.25], 12, 40), DARK); const curve = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), roll = dice(seed); for (let i = 0; i < count; i++) { const p = curve.getPoint(roll(0.05, 1)), a = roll(-0.9, 0.9) + (i % 2 ? 0 : Math.PI); leaf(s, [p.x, p.y, p.z + 0.06], roll(0.35, 0.55), a); } };
function leaf(s: Stage, at: At, long: number, lean: number, tilt = 0.25) { const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.quadraticCurveTo(long * 0.36, long * 0.4, 0, long); shape.quadraticCurveTo(-long * 0.36, long * 0.4, 0, 0); const { add } = thing(s, at, { lean, tilt }); add(new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }), GREEN); add(new THREE.BoxGeometry(0.012, long * 0.9, 0.012), DARK, [0, long * 0.46, 0.014]); }
/** A daisy on its stalk. */
function flower(s: Stage, [x, y, z]: At, h: number, size: number, petals: THREE.Material) { s.put(strand([[x, y, z], [x + h * 0.05, y + h * 0.5, z], [x, y + h, z]], [0.025, 0.02, 0.02], 8, 16), GREEN); const { add } = thing(s, [x, y + h, z], { tilt: 0.75 }); for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283; add(new THREE.SphereGeometry(1, 14, 10).scale(size * 0.17, 0.02, size * 0.36), petals, [Math.sin(a) * size * 0.5, 0, Math.cos(a) * size * 0.5], [0, a, 0]); } add(new THREE.SphereGeometry(size * 0.24, 18, 12).scale(1, 0.5, 1), GOLD, [0, 0.02, 0]); }

export const VESPEIRA: Record<string, () => Promise<Picture>> = {
  /** The cover: the queen before the sun. */
  async 'vespeira-capa'() {
    const s = stage([0, 0.8, 7.4], [0, 1.6, 0], { fov: 34, sun: [-4, 5, 6] });
    await actor(s, 'vespeira', 1.55, [0, 0.1, 0], 0.15, 'idle', { steps: 30 });
    for (const [x, y, r] of [[-2.0, -0.2, 1], [2.0, -0.2, 1]]) for (const [a, b, ring] of comb(2, 0.27)) if (ring <= r + 1 && y + b < 0.55) s.put(cell(0.27, 0.35), GOLD, [x + a, y + b, -0.6]);
    return print(s, [0, 0.24, 0.62]);
  },
  /** She lands among the ships, and nobody says no. */
  async 'vespeira-coroa'() {
    const s = stage([0, 1.3, 8], [0, 1.6, 0], { fov: 36, sun: [-4, 5, 6] });
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE, [0, -0.4, 0]);
    await actor(s, 'vespeira', 1.35, [0, 0.35, 0.2], 0.1, 'aim', { steps: 30 });
    for (const [x, y, z, t] of [[-1.35, 0.6, 1.0, 0.8], [1.35, 0.6, 1.0, -0.8], [-1.75, 2.75, -1, 0.5], [1.75, 2.75, -1, -0.5]]) await ship(s, 'ferrao', [x, y, z], 0.5, t);
    return print(s, [0, 0.5, 0.4]);
  },
  /** A palace of plates, bolts and aerials. */
  async 'vespeira-colmeia'() {
    const s = stage([0, 1.5, 8], [0, 1.75, 0], { fov: 36, sun: [-3, 5, 7], ambient: 0.35 });
    s.put(new THREE.PlaneGeometry(40, 40), BLACK, [0, 2, -3.2]);
    for (const [x, y, ring] of comb(5, 0.52)) s.put(cell(0.52, 0.9 - ring * 0.05), (Math.round(x * 7 + y * 5) % 5) ? IRON : GOLD, [x, 1.8 + y, -2.6 + ring * 0.18]);
    const roll = dice(5); for (let i = 0; i < 8; i++) { const x = roll(-2.6, 2.6); s.put(new THREE.CylinderGeometry(0.02, 0.02, 1, 6), WHITE, [x, 4.3 + roll(-0.3, 0.2), -0.6]); s.put(new THREE.SphereGeometry(0.06, 10, 8), RED, [x, 3.85 + roll(-0.1, 0.1), -0.55]); }
    await actor(s, 'vespeira', 1.45, [0, 0.35, 0.4], -0.15, 'idle', { steps: 30 });
    return print(s, NOWHERE, true);
  },
  /** Towers full of little windows, like a comb. */
  async 'vespeira-cidade'() {
    const s = stage([0, 1.6, 8], [0, 1.45, 0], { fov: 37, sun: [-4, 5, 6] });
    skyline(s, -18, -13, 13, 6, 11, 7, -6.5, 0.4); skyline(s, -9, -9, 9, 3, 6, 19, -6, 0.4);
    await actor(s, 'vespeira', 1.5, [0.1, 0.2, 0.2], 0.45, 'strike', { steps: 30 });
    for (const [x, y, z, t] of [[-2.2, 2.9, -2, 0.6], [2.3, 2.3, -2, -0.4], [-2.1, 0.4, -1, 0.9]]) await ship(s, 'ferrao', [x, y, z], 0.34, t);
    return print(s, [0.35, 0.5, 0.42]);
  },
  /** The real thing, on a flower. */
  async 'vespeira-marimbondo'() {
    const s = stage([1.0, 1.75, 4.6], [0, 1.15, 0], { fov: 33, sun: [-3, 6, 6], ambient: 0.7 });
    ground(s, PALE, { flat: 6, y: -1.2 });
    flower(s, [0.1, -1, 0], 1.75, 1.55, RED);
    wasp(s, [-0.05, 0.78, 0.15], { turn: 1.0, size: 1.6, open: 0.75, tilt: -0.05 });
    for (const [x, z, h, k] of [[-1.7, -1.4, 1.5, WHITE], [1.6, -1.8, 1.7, WHITE], [-1.2, -2.6, 2.1, GOLD]] as const) flower(s, [x, -1, z], h, 0.8, k);
    leaf(s, [0.2, -0.5, 0.05], 0.7, -1.1); leaf(s, [0.05, -0.3, 0.05], 0.7, 1.15);
    return print(s, [-0.45, 0.62, 0.26]);
  },
  /** A nest of paper under a bough. */
  async 'vespeira-papel'() {
    const s = stage([0, 0.85, 6], [0, 1.4, 0], { fov: 34, sun: [-3, 4, 7], ambient: 0.7 });
    branch(s, [[-2.6, 2.75, 0], [-0.8, 2.85, 0.05], [0.8, 2.7, 0], [2.6, 3.05, -0.1]], 0.13, 3);
    s.put(strand([[0, 2.8, 0], [0, 2.45, 0]], [0.05, 0.05], 8, 6), PAPER);
    const { group, add } = thing(s, [0, 1.75, 0], { tilt: 0.35 });
    for (const [x, y, ring] of comb(3, 0.22)) add(cell(0.22, 0.62 - ring * 0.09), PAPER, [x, y, -0.2 + ring * 0.02]);
    add(new THREE.SphereGeometry(1.32, 40, 20, 0, 6.283, 0, 0.9).rotateX(-Math.PI / 2).scale(1, 1, 0.4), PAPER, [0, 0, -0.2]);
    for (const [x, y] of comb(1, 0.22)) if (x || y) add(new THREE.SphereGeometry(0.11, 12, 10), WHITE, [x, y, 0.25]);
    group.updateMatrixWorld();
    wasp(s, [-0.5, 1.15, 0.62], { turn: 0.6, tilt: -0.9, size: 0.95, open: 0.4 }); wasp(s, [1.25, 0.35, 0.8], { turn: -0.9, size: 0.72, open: 1.0, tilt: -0.3 }); wasp(s, [0.62, 1.95, 0.55], { turn: -2.4, tilt: 0.8, size: 0.7, open: 0.35 });
    return print(s, [0.5, -0.55, 0.24]);
  },
  /** A guard for the kitchen garden. */
  async 'vespeira-jardim'() {
    const s = stage([0, 1.5, 5.2], [0, 1.1, 0], { fov: 34, sun: [-3, 6, 6], ambient: 0.7 });
    ground(s, PALE, { flat: 5 });
    s.put(strand([[-0.2, 0, 0], [-0.3, 1, 0], [-0.1, 2.2, 0], [0.1, 2.9, 0]], [0.06, 0.05, 0.04, 0.02], 10, 24), GREEN);
    for (const [y, a, l] of [[0.5, 1.2, 1.0], [0.75, -1.3, 1.4], [1.35, 1.15, 1.1], [1.9, -1.0, 0.9], [2.4, 0.9, 0.7], [2.8, -0.3, 0.5]]) leaf(s, [-0.22 + y * 0.05, y, 0.05], l, a, 0.35);
    for (const [x, y, r] of [[-0.75, 0.95, 0.24], [-0.95, 1.75, 0.2], [-0.45, 2.45, 0.17]]) { s.put(new THREE.SphereGeometry(r, 22, 16).scale(1, 0.9, 1), RED, [x, y, 0.35]); for (let i = 0; i < 5; i++) s.put(new THREE.ConeGeometry(0.035, 0.16, 4), GREEN, [x + Math.sin(i * 1.26) * 0.07, y + r * 0.88, 0.35 + Math.cos(i * 1.26) * 0.07]).rotation.set(Math.cos(i * 1.26) * 1.2, 0, -Math.sin(i * 1.26) * 1.2); }
    // The caterpillar on the leaf.
    for (let i = 0; i < 8; i++) { const x = 0.35 + i * 0.125, y = 1.12 + Math.sin(i * 0.9) * 0.06; s.put(new THREE.SphereGeometry(0.1, 14, 12), i % 2 ? GOLD : soft(0x55606c), [x, y, 0.42]); s.put(new THREE.CylinderGeometry(0.015, 0.01, 0.1, 6), DARK, [x, y - 0.11, 0.46]); }
    s.put(new THREE.SphereGeometry(0.12, 16, 12), RED, [0.24, 1.17, 0.44]); for (const x of [-0.05, 0.05]) s.put(new THREE.SphereGeometry(0.024, 8, 6), BLACK, [0.22 + x, 1.2, 0.55]);
    wasp(s, [1.0, 1.55, 0.65], { turn: -1.05, tilt: 0.35, size: 1.05, open: 0.95 });
    return print(s, [0.55, 0.66, 0.24]);
  },
  /** Two queens look at each other. */
  async 'vespeira-fim'() {
    const s = stage([0, 1.2, 6], [0, 1.35, 0], { fov: 34, sun: [-3, 5, 6], ambient: 0.6 });
    await actor(s, 'vespeira', 1.2, [-0.65, 0.2, 0], 0.65, 'idle', { steps: 30 });
    branch(s, [[2.8, 0.55, 0], [1.9, 0.75, 0], [1.0, 0.8, 0.1], [0.35, 0.95, 0.1]], 0.12, 8, 7);
    wasp(s, [1.15, 0.86, 0.2], { turn: -1.0, size: 1.15, open: 0.7 });
    return print(s, [0.15, 0.42, 0.46]);
  },
};
