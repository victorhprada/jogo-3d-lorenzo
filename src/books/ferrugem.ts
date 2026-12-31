// The pictures of the book of Ferrugem: the machine of the port, and what rust really is.
import * as THREE from 'three';
import { dice, strand } from '../missions/bodies/sculpt.ts';
import type { Picture } from './engraving.ts';
import { NOWHERE, PALE, print, skyline, WALL } from './island.ts';
import { BLACK, car, flat, folk, GOLD, GREEN, GREY, RED, thing, WHITE } from './props.ts';
import { actor, DARK, ground, IRON, plain, rock, stage, STONE, WOOD, type At, type Stage } from './studio.ts';

const soft = (color: number) => plain(color, { flatShading: false }), RUST = soft(0xe06a1a), BLUE = soft(0x2f7fd0), PAINT = [RED, BLUE, GOLD, GREEN, GREY];
/** Scrap pressed into cubes, piled up. */
const cubes = (s: Stage, [x, y, z]: At, wide: number, high: number, size: number, seed: number) => { const roll = dice(seed); for (let j = 0; j < high; j++) for (let i = 0; i < wide - (j % 2); i++) { const m = s.put(new THREE.BoxGeometry(size * 0.95, size * 0.93, size * 0.95, 1, 1, 1), PAINT[Math.floor(roll(0, 5))], [x + (i - (wide - 1 - (j % 2)) / 2) * size, y + (j + 0.5) * size, z]); m.rotation.y = roll(-0.1, 0.1); for (let k = 0; k < 3; k++) { const c = s.put(new THREE.BoxGeometry(size * roll(0.3, 0.8), size * 0.07, 0.04), DARK, [m.position.x + roll(-0.08, 0.08) * size, m.position.y + (k - 1) * size * 0.27, z + size * 0.49]); c.rotation.z = roll(-0.2, 0.2); } } };
/** A crane of the port: legs, a long arm and a cable. */
function crane(s: Stage, at: At, size: number, turn = 0) {
  const { add } = thing(s, at, { size, turn });
  for (const x of [-0.5, 0.5]) for (const z of [-0.4, 0.4]) add(new THREE.BoxGeometry(0.1, 3, 0.1), DARK, [x, 1.5, z]);
  for (const y of [0.9, 2.0, 3]) add(new THREE.BoxGeometry(1.15, 0.1, 0.95), DARK, [0, y, 0]);
  add(new THREE.BoxGeometry(5, 0.16, 0.2), DARK, [1.1, 3.35, 0]); add(new THREE.BoxGeometry(0.12, 1.2, 0.12), DARK, [0, 3.8, 0]); add(new THREE.BoxGeometry(0.7, 0.5, 0.6), RED, [-0.9, 3.1, 0]);
  for (const [x, a, h] of [[1.7, 1.16, 3.6], [-0.65, -0.75, 1.6]]) add(new THREE.BoxGeometry(0.05, h, 0.05), DARK, [x, 3.85, 0], [0, 0, a]);
  add(new THREE.BoxGeometry(0.03, 1.3, 0.03), DARK, [3.2, 2.7, 0]);
}

export const FERRUGEM: Record<string, () => Promise<Picture>> = {
  /** The cover: smoke, sun and iron. */
  async 'ferrugem-capa'() {
    const s = stage([0, 0.9, 8.4], [0, 1.95, 0], { fov: 34, sun: [-4, 5, 6] });
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE);
    crane(s, [-3.3, 0, -5], 1.3); cubes(s, [2.7, 0, -2], 3, 3, 0.75, 4);
    await actor(s, 'ferrugem', 1.65, [0, 0, 0], 0.25, 'idle', { steps: 14 });
    return print(s, [0, 0.36, 0.6]);
  },
  /** Young and shiny, on a good day of work. */
  async 'ferrugem-porto'() {
    const s = stage([0, 1.7, 9], [0, 1.85, 0], { fov: 35, sun: [-4, 5, 6] });
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE);
    crane(s, [-2.6, 0, -6], 1.2);
    cubes(s, [1.95, 0, -0.9], 3, 4, 0.62, 9);
    await actor(s, 'ferrugem', 1.25, [-0.75, 0, -0.2], 0.4, 'idle', { steps: 14 });
    car(s, [1.2, 0, 1.6], BLUE, { size: 0.72, turn: 0.25 });
    folk(s, [-2.0, 0, 1.2], { turn: 0.7, size: 0.85, cloth: GOLD, hat: 'helmet', hands: [[0.4, 1.5, 0.3]] });
    return print(s, [0.55, 0.66, 0.24]);
  },
  /** At the back of a shed, with the fire still on. */
  async 'ferrugem-galpao'() {
    const s = stage([0, 1.4, 8], [0, 1.75, 0], { fov: 36, sun: [-2, 7, 4], power: 2.2, ambient: 0.35 });
    s.put(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), STONE); s.put(new THREE.PlaneGeometry(40, 20), DARK, [0, 5, -3]);
    for (let i = 0; i < 9; i++) if (i !== 5) s.put(new THREE.BoxGeometry(0.85, 0.12, 5), WOOD, [(i - 4) * 0.95, 4.25 - Math.abs(i - 4) * 0.22, -0.8]).rotation.z = i < 4 ? 0.23 : i > 4 ? -0.23 : 0;
    for (const x of [-2.55, 2.55]) s.put(new THREE.BoxGeometry(0.25, 5, 0.25), WOOD, [x, 2, 0.4]);
    // The rain comes in through the hole.
    const roll = dice(3); for (let i = 0; i < 22; i++) s.put(new THREE.BoxGeometry(0.018, roll(0.2, 0.45), 0.018), flat(0xffffff, 2), [1.05 + roll(-0.3, 0.3), roll(0.6, 4.1), 0.7]).rotation.z = 0.08;
    s.put(new THREE.CircleGeometry(0.75, 40).scale(1.3, 1, 1).rotateX(-Math.PI / 2), flat(0xffffff, 1), [1.0, 0.02, 1.3]);
    await actor(s, 'ferrugem', 1.45, [-0.35, 0, -0.8], 0.25, 'down', { steps: 60, t: 0.3 });
    for (const [r, n] of [[0.4, 8], [0.75, 8], [1.1, 8]]) for (let i = 0; i < n; i++) { const a = -(i / n) * Math.PI / 2, b = -((i + 1) / n) * Math.PI / 2; s.put(strand([[-2.4 + Math.cos(a) * r, 3.9 + Math.sin(a) * r, 0.45], [-2.4 + Math.cos(b) * r, 3.9 + Math.sin(b) * r, 0.45]], [0.01, 0.01], 5, 4), WHITE); }
    for (let i = 0; i <= 4; i++) { const a = -(i / 4) * Math.PI / 2; s.put(strand([[-2.4, 3.9, 0.45], [-2.4 + Math.cos(a) * 1.25, 3.9 + Math.sin(a) * 1.25, 0.45]], [0.01, 0.01], 5, 4), WHITE); }
    cubes(s, [2.0, 0, -1.4], 2, 2, 0.6, 6);
    return print(s, NOWHERE, true);
  },
  /** Awake, and the whole city looks like scrap. */
  async 'ferrugem-acorda'() {
    const s = stage([0, 0.9, 12], [0, 2.9, 0], { fov: 34, sun: [-4, 4, 6] });
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE);
    skyline(s, -9, -9, 9, 3, 6, 15, 0, 0.5);
    await actor(s, 'ferrugem', 2.5, [0, 0, -1.2], 0.2, 'walk', { steps: 24, speed: 6 });
    for (const [x, z, t, m] of [[-1.9, 3.2, 0.5, RED], [1.75, 3.5, -0.4, GOLD], [0.1, 4.4, 0.15, BLUE]] as const) car(s, [x, 0, z], m, { size: 0.55, turn: t });
    for (const x of [-2.9, 2.9]) { s.put(new THREE.CylinderGeometry(0.05, 0.06, 2.6, 8), DARK, [x, 1.3, 1.5]); s.put(new THREE.SphereGeometry(0.17, 16, 12), GOLD, [x, 2.7, 1.5]); }
    return print(s, [0, 0.42, 0.44], true);
  },
  /** An old anchor on the beach. */
  async 'ferrugem-ancora'() {
    const s = stage([0, 1.3, 6.4], [0, 1.4, 0], { fov: 34, sun: [-4, 5, 6] });
    ground(s, PALE, { flat: 3, rise: 0.25 });
    const sea = new THREE.PlaneGeometry(60, 16, 220, 60).rotateX(-Math.PI / 2), p = sea.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getZ(i) * 2.2 + Math.sin(p.getX(i) * 0.8)) * 0.12); sea.computeVertexNormals(); s.put(sea, soft(0x3f8fd0), [0, 0.12, -11]);
    const { add } = thing(s, [0, -0.15, 0], { lean: 0.22, turn: 0.3, size: 1.15 });
    add(new THREE.CylinderGeometry(0.1, 0.13, 2.2, 14), RUST, [0, 1.25, 0]); add(new THREE.TorusGeometry(0.22, 0.055, 12, 30), RUST, [0, 2.55, 0]); add(new THREE.CylinderGeometry(0.065, 0.065, 1.3, 12).rotateZ(Math.PI / 2), RUST, [0, 2.12, 0]); for (const x of [-0.65, 0.65]) add(new THREE.SphereGeometry(0.11, 14, 12), RUST, [x, 2.12, 0]);
    add(new THREE.TorusGeometry(0.95, 0.12, 14, 44, Math.PI * 0.86).rotateZ(Math.PI * 1.07), RUST, [0, 1.12, 0]);
    for (const x of [-1, 1]) add(new THREE.ConeGeometry(0.22, 0.5, 4).scale(1, 1, 0.5), RUST, [x * 0.92, 1.02, 0], [0, 0, x * 0.25]);
    for (let i = 0; i < 9; i++) { const m = s.put(new THREE.TorusGeometry(0.12, 0.035, 8, 18).scale(1.4, 1, 1), RUST, [-0.5 - i * 0.25, 2.55 - i * 0.29 + (i > 6 ? 0.12 : 0), 0.35 + i * 0.08]); m.rotation.set((i % 2) * 1.5, 0, 0.85); }
    const roll = dice(6); for (let i = 0; i < 26; i++) s.put(new THREE.TetrahedronGeometry(roll(0.03, 0.08)), RUST, [roll(-1.1, 1.3), 0.03, roll(0.5, 1.5)]);
    rock(s, [1.7, 0.1, 0.7], [0.35, 0.25, 0.3], 3); rock(s, [-1.8, 0.1, 0.9], [0.3, 0.2, 0.25], 6);
    return print(s, [0.45, 0.62, 0.26]);
  },
  /** Mars, and a small machine from here that went to see it. */
  async 'ferrugem-marte'() {
    const s = stage([0, 1.1, 7], [0, 1.75, 0], { fov: 35, sun: [-4, 5, 6], ambient: 0.7 });
    const g = new THREE.SphereGeometry(1.55, 90, 70), p = g.attributes.position, q = new THREE.Vector3(), roll = dice(11), holes = Array.from({ length: 16 }, () => ({ at: new THREE.Vector3(roll(-1, 1), roll(-1, 1), roll(0.2, 1)).normalize(), r: roll(0.1, 0.24) }));
    for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).normalize(); let k = 1; for (const { at, r } of holes) { const d = q.distanceTo(at) / r; if (d < 1.25) k += d < 1 ? -0.035 : 0.02; } p.setXYZ(i, q.x * 1.55 * k, q.y * 1.55 * k, q.z * 1.55 * k); } g.computeVertexNormals();
    s.put(g, RUST, [0.35, 2.75, -2.5]);
    ground(s, soft(0xe07a30), { flat: 2.5, rise: 0.35 });
    const { add } = thing(s, [-0.35, 0, 0.8], { turn: 0.5, size: 1.05 }); // the rover
    add(new THREE.BoxGeometry(0.75, 0.24, 1.0), WHITE, [0, 0.52, 0]); add(new THREE.BoxGeometry(0.95, 0.04, 0.8), BLUE, [0, 0.68, -0.15]);
    for (const x of [-0.47, 0.47]) { for (const z of [-0.45, 0, 0.45]) { add(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 18).rotateZ(Math.PI / 2), DARK, [x, 0.16, z]); add(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12).rotateZ(Math.PI / 2), WHITE, [x, 0.16, z]); } add(new THREE.BoxGeometry(0.05, 0.05, 1), STONE, [x * 0.9, 0.36, 0]); }
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 10), STONE, [0.2, 0.98, 0.35]); add(new THREE.BoxGeometry(0.34, 0.2, 0.18), WHITE, [0.2, 1.4, 0.35]); for (const x of [-0.08, 0.08]) add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 14).rotateX(Math.PI / 2), BLACK, [0.2 + x, 1.4, 0.46]);
    for (let i = 0; i < 7; i++) for (const x of [-0.47, 0.47]) s.put(new THREE.BoxGeometry(0.14, 0.01, 0.12), DARK, [-0.35 + x * 0.9 - 0.5 - i * 0.14, 0.02, 0.8 - x * 0.45 - 0.65 - i * 0.24]).rotation.y = 0.5;
    rock(s, [1.35, 0.05, 1.1], [0.3, 0.2, 0.25], 2, RUST); rock(s, [-1.65, 0.05, 1.5], [0.22, 0.14, 0.2], 5, RUST);
    return print(s, NOWHERE, true);
  },
  /** A magnet as big as a car. */
  async 'ferrugem-ima'() {
    const s = stage([0, 1.4, 8.6], [0, 2.05, 0], { fov: 36, sun: [-4, 5, 6] });
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE);
    for (const k of [-0.7, 0.7]) s.put(new THREE.BoxGeometry(0.04, 1.6, 0.04), DARK, [k * 0.45, 4.35, 0]).rotation.z = k * 0.35;
    s.put(new THREE.CylinderGeometry(0.85, 0.95, 0.32, 36), IRON, [0, 3.45, 0]); s.put(new THREE.CylinderGeometry(0.97, 0.97, 0.12, 36), RED, [0, 3.25, 0]);
    car(s, [0.05, 2.25, 0], BLUE, { size: 1.0, turn: 0.2, lean: 0.12 });
    const roll = dice(14); // little things that fly up to the magnet
    for (const [x, y] of [[-1.15, 2.5], [1.25, 2.7], [-0.9, 1.6], [0.95, 1.7], [0.2, 1.75]]) { const m = s.put(roll() > 0.5 ? new THREE.TorusGeometry(0.11, 0.035, 8, 6) : new THREE.CylinderGeometry(0.03, 0.03, 0.34, 6), IRON, [x, y, 0.5]); m.rotation.z = roll(0, 3); }
    cubes(s, [-1.95, 0, -0.6], 2, 2, 0.7, 2); cubes(s, [2.1, 0, -0.9], 2, 2, 0.7, 8);
    car(s, [0.3, 0, -0.6], RED, { size: 0.85, pressed: 0.45, turn: -0.1 }); car(s, [0.25, 0.55, -0.6], GOLD, { size: 0.85, pressed: 0.55, turn: 0.12 });
    folk(s, [-0.95, 0, 1.6], { turn: 0.9, size: 0.72, cloth: GOLD, hat: 'helmet', hands: [[0.4, 1.7, 0.2]] });
    // New things: a pan and a bicycle wheel.
    const { add } = thing(s, [1.35, 0, 1.6]); add(new THREE.CylinderGeometry(0.32, 0.28, 0.3, 28), IRON, [0, 0.16, 0]); add(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 28), BLACK, [0, 0.31, 0]); add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8).rotateZ(Math.PI / 2), DARK, [0.52, 0.26, 0]);
    return print(s, [-0.55, 0.68, 0.22]);
  },
  /** An old toy, found again. */
  async 'ferrugem-fim'() {
    const s = stage([0, 1.0, 7], [0, 1.55, 0], { fov: 35, sun: [-4, 5, 6] });
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE); s.put(new THREE.BoxGeometry(12, 1.2, 0.3), WALL, [0, 0.6, -4]);
    await actor(s, 'ferrugem', 1.35, [-0.55, 0, -0.7], 0.45, 'down', { steps: 60, t: 0 });
    folk(s, [1.35, 0, 0.7], { turn: -0.9, size: 0.72, cloth: BLUE, hair: DARK, hands: [[-0.16, 1.1, 0.48], [0.16, 1.1, 0.48]] });
    const { add } = thing(s, [0.98, 0.78, 1.0], { turn: 0.2, size: 0.6 }); // a toy robot
    add(new THREE.BoxGeometry(0.42, 0.5, 0.3), GOLD, [0, 0.45, 0]); add(new THREE.BoxGeometry(0.34, 0.28, 0.28), GOLD, [0, 0.87, 0]); for (const x of [-1, 1]) { add(new THREE.SphereGeometry(0.05, 10, 8), BLACK, [x * 0.08, 0.9, 0.15]); add(new THREE.BoxGeometry(0.1, 0.4, 0.14), RED, [x * 0.29, 0.45, 0]); add(new THREE.BoxGeometry(0.14, 0.22, 0.2), RED, [x * 0.11, 0.1, 0]); } add(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6), DARK, [0, 1.1, 0]); add(new THREE.SphereGeometry(0.045, 10, 8), RED, [0, 1.22, 0]);
    return print(s, [0.45, 0.62, 0.26]);
  },
};
