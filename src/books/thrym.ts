// The pictures of the book of Thrym: the lonely king of the ice, and the wedding of the myth.
import * as THREE from 'three';
import { crystal, dice } from '../missions/bodies/sculpt.ts';
import type { Picture } from './engraving.ts';
import { barrel, folk, GINGER, GOLD, mjolnir, RED, thing, trumpet, WHITE } from './props.ts';
import { actor, DARK, done, ground, IRON, peaks, plain, rock, SNOW, stage, STONE, WOOD, type At, type Stage } from './studio.ts';

const ICE = plain(0x4f9fe0), PALE = plain(0xdfeaf5);
/** A bunch of crystals that grows out of the ground. */
function crystals({ put }: Stage, [x, y, z]: At, h: number, seed: number, material: THREE.Material = PALE) {
  const roll = dice(seed);
  for (let i = 0; i < 7; i++) for (const g of crystal([x + roll(-0.3, 0.3) * h * 0.5, y - 0.05, z + roll(-0.2, 0.2) * h], [roll(-0.45, 0.45), 1, roll(-0.2, 0.2)], h * roll(0.45, 1), h * roll(0.07, 0.13), i)) put(g, i % 3 ? material : ICE);
}
function gold({ put }: Stage, [x, y, z]: At, size: number, seed: number) {
  const roll = dice(seed), coin = new THREE.CylinderGeometry(0.09, 0.09, 0.025, 14);
  for (let i = 0; i < 170; i++) { const a = roll(0, 6.283), r = Math.sqrt(roll()), m = put(coin, GOLD, [x + Math.cos(a) * r * size, y + (1 - r) * size * 0.7 + roll(0, 0.05), z + Math.sin(a) * r * size * 0.7]); m.rotation.set(roll(-0.7, 0.9), 0, roll(-0.6, 0.6)); }
}
/** The wedding cake. */
function cake(s: Stage, at: At, size: number) {
  const { add } = thing(s, at, { size });
  for (const [r, h, y] of [[0.75, 0.42, 0], [0.54, 0.38, 0.42], [0.33, 0.34, 0.8]]) { add(new THREE.CylinderGeometry(r, r, h, 40), WHITE, [0, y + h / 2, 0]); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; add(new THREE.SphereGeometry(0.06, 10, 8), i % 2 ? RED : WHITE, [Math.cos(a) * r, y + h, Math.sin(a) * r]); } }
  add(new THREE.SphereGeometry(0.1, 16, 12), RED, [0, 1.22, 0]);
}
const table = (s: Stage, [x, y, z]: At, w: number, d: number) => { s.put(new THREE.BoxGeometry(w, 0.1, d), WOOD, [x, y, z]); s.put(new THREE.BoxGeometry(w * 0.98, y * 0.5, d * 0.96), WHITE, [x, y * 0.78, z]); };

export const THRYM: Record<string, () => Promise<Picture>> = {
  /** The cover: the king among his crystals. */
  async 'thrym-capa'() {
    const s = stage([0, 1.5, 9.4], [0, 2.1, 0], { fov: 35, sky: [0.95, 0.3], sun: [-4, 6, 6] });
    s.stars(50, 3);
    ground(s, SNOW, { flat: 4 });
    peaks(s, -40, 11, 19, 4);
    await actor(s, 'thrym', 1.75, [0, 0, 0], 0.2, 'idle', { steps: 14 });
    for (const [x, z, h, k] of [[-2.7, 0.2, 2.2, 1], [2.7, 0, 2.5, 2], [-1.9, 1.7, 0.9, 3], [2.0, 1.7, 0.8, 4]]) crystals(s, [x, 0, z], h, k);
    return done(s);
  },
  /** Good morning, handsome: before a mirror of ice. */
  async 'thrym-palacio'() {
    const s = stage([0.4, 1.9, 9.2], [0.35, 1.75, 0], { fov: 37, sky: [0.8, 0.35], sun: [-5, 6, 5] });
    s.put(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), SNOW);
    for (const x of [-3.6, -1.6, 1.4, 3.6]) { s.put(new THREE.CylinderGeometry(0.28, 0.34, 7, 6), PALE, [x, 3.5, -4]); }
    await actor(s, 'thrym', 1.45, [-1.05, 0, 0], 1.0, 'idle', { steps: 14 });
    const { add } = thing(s, [2.25, 0, 0], { turn: -0.55 });
    add(new THREE.BoxGeometry(2.0, 3.5, 0.14), ICE, [0, 1.75, -0.08]); add(new THREE.BoxGeometry(1.7, 3.2, 0.1), PALE, [0, 1.75, 0]);
    for (const [x, y] of [[-0.4, 2.5], [0.3, 1.5], [0.1, 2.9]]) add(new THREE.BoxGeometry(0.05, 0.7, 0.12), ICE, [x, y, 0.01], [0, 0, -0.7]);
    gold(s, [-2.9, 0, 1.2], 0.85, 1); gold(s, [0.5, 0, 2.2], 0.6, 2); gold(s, [3.1, 0, -1.2], 0.9, 3);
    return done(s);
  },
  /** A cake, a long table and one plate. */
  async 'thrym-bolo'() {
    const s = stage([0, 2.0, 8.6], [0.2, 1.75, 0], { fov: 36, sky: [0.75, 0.25], sun: [-4, 6, 5] });
    ground(s, SNOW, { flat: 5 });
    peaks(s, -40, 8, 14, 9);
    await actor(s, 'thrym', 1.4, [-0.75, 0, -1.1], 0.15, 'idle', { steps: 14 });
    table(s, [0, 0.85, 0.9], 4.4, 1.1);
    cake(s, [1.35, 0.9, 0.8], 1.05);
    s.put(new THREE.CylinderGeometry(0.34, 0.26, 0.05, 28), IRON, [-0.75, 0.93, 1.1]);
    for (const x of [-1.8, -0.1]) { s.put(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10), WHITE, [x, 1.1, 0.9]); s.put(new THREE.ConeGeometry(0.04, 0.13, 8), GOLD, [x, 1.38, 0.9]); }
    const roll = dice(5); // garlands
    for (let i = 0; i <= 26; i++) { const k = i / 26, x = -3 + k * 6; s.put(new THREE.SphereGeometry(roll(0.07, 0.11), 10, 8), i % 3 ? WHITE : RED, [x, 3.75 - Math.abs(Math.sin(k * Math.PI * 2)) * 0.45, -2.2]); }
    return done(s);
  },
  /** The trumpet of Asgard, much too small for him. */
  async 'thrym-trombeta'() {
    const s = stage([0, 1.4, 8.4], [-0.1, 1.6, 0], { fov: 37, sky: [0.5, 0.08], sun: [-4, 5, 6] });
    s.stars(50, 8);
    ground(s, SNOW, { flat: 4 });
    await actor(s, 'thrym', 1.5, [0.75, 0, -0.9], -0.35, 'idle', { steps: 60 });
    s.put(new THREE.CylinderGeometry(0.62, 0.8, 0.55, 7), PALE, [-1.0, 0.27, 1]);
    trumpet(s, [-1.0, 0.85, 1.05], { turn: 0.25, size: 1.25 });
    for (const [x, z, h, k] of [[-2.7, -1.5, 2.8, 1], [3.0, -1.5, 2.6, 5]]) crystals(s, [x, 0, z], h, k);
    return done(s);
  },
  /** The ground cut open: the hammer lies far below. */
  async 'thrym-fundo'() {
    const s = stage([0, 0, 13], [0, 0.35, 0], { fov: 38, sky: [0.95, 0.6], sun: [-4, 5, 7] });
    const roll = dice(9), top = 1.75;
    for (const x of [-1, 1]) s.put(new THREE.BoxGeometry(5, 7, 1.5), DARK, [x * 3.05, top - 3.5, 0]);
    s.put(new THREE.BoxGeometry(9, 7, 0.4), plain(0x4a4f58), [0, top - 3.5, -1]);
    s.put(new THREE.BoxGeometry(9, 1.4, 1.5), DARK, [0, -3.75, 0]);
    for (let i = 0; i < 46; i++) { const x = roll(0.8, 3.6) * (i % 2 ? 1 : -1); rock(s, [x, roll(-3.4, 1.4), 0.75], [roll(0.1, 0.3), roll(0.08, 0.2), 0.12], i); }
    s.put(new THREE.BoxGeometry(9, 0.16, 1.7), SNOW, [0, top + 0.05, 0]).scale.x = 1;
    s.put(new THREE.BoxGeometry(1.1, 0.4, 1.9), plain(0x4a4f58), [0, top + 0.05, 0.05]);
    mjolnir(s, [0, -3.05, 0.4], { size: 1.0, lean: 0.12 });
    s.put(new THREE.CylinderGeometry(0.02, 0.02, 3.3, 6), WOOD, [0, 0.35, 0.2]);
    const { add } = thing(s, [0, -1.35, 0.2]); add(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12), flat(), [0, 0, 0]); add(new THREE.ConeGeometry(0.22, 0.16, 12), IRON, [0, 0.22, 0]); add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), IRON, [0, -0.17, 0]);
    await actor(s, 'thrym', 0.95, [1.75, top + 0.1, 0], -0.5, 'idle', { steps: 14 });
    folk(s, [-1.75, top + 0.1, 0.1], { turn: 0.6, size: 0.95, beard: GINGER, hair: GINGER, hands: [[-0.42, 1.75, 0.15], [0.42, 1.75, 0.15]] });
    return done(s);
  },
  /** The prettiest bride in Asgard, and her maid. */
  async 'thrym-noiva'() {
    const s = stage([0, 1.25, 5.4], [0, 1.12, 0], { fov: 34, sky: [0.92, 0.45], sun: [-4, 5, 6] });
    ground(s, SNOW, { flat: 5 });
    peaks(s, -40, 7, 12, 14);
    const bride = folk(s, [-0.55, 0, 0.1], { turn: 0.25, size: 1.25, cloth: WHITE, beard: GINGER, hat: 'veil', hands: [[0.12, 1.02, 0.36], [-0.12, 1.02, 0.36]] });
    for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; bride.add(new THREE.SphereGeometry(0.035, 10, 8), GOLD, [Math.cos(a) * 0.21, 1.22 - Math.sin(a) * 0.12, 0.19 + Math.sin(a) * 0.05]); }
    const roll = dice(3); for (let i = 0; i < 12; i++) bride.add(new THREE.SphereGeometry(roll(0.05, 0.08), 10, 8), i % 2 ? RED : GOLD, [roll(-0.15, 0.15), 1.08 + roll(-0.08, 0.1), 0.44 + roll(0, 0.06)]);
    await actor(s, 'loki', 0.98, [0.85, 0.12, -0.2], -0.35, 'idle', { steps: 90 });
    return done(s);
  },
  /** What is left of the ox, the salmon and the barrels. */
  async 'thrym-banquete'() {
    const s = stage([0, 3.3, 7.8], [0, 1.35, 0], { fov: 38, sky: [0.55, 0.12], sun: [-4, 6, 5] });
    s.put(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), STONE);
    for (const x of [-3.2, 3.2]) s.put(new THREE.CylinderGeometry(0.3, 0.36, 6, 6), PALE, [x, 3, -3.5]);
    await actor(s, 'thrym', 1.3, [1.15, 0, -1.0], -0.35, 'stun', { steps: 30 });
    folk(s, [-1.05, 0.15, -0.35], { turn: 0.35, size: 1.4, cloth: WHITE, beard: GINGER, hat: 'veil', hands: [[0.35, 1.3, 0.4], [-0.35, 1.2, 0.4]] });
    table(s, [0, 0.8, 0.9], 4.6, 1.0);
    const bone = (x: number, z: number, size: number, turn: number) => { const { add } = thing(s, [x, 0.9, z], { turn, size }); add(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8).rotateZ(Math.PI / 2), WHITE); add(new THREE.ConeGeometry(0.14, 0.3, 4).rotateZ(Math.PI / 2), WHITE, [-0.5, 0, 0]); add(new THREE.ConeGeometry(0.16, 0.2, 3).rotateZ(-Math.PI / 2), WHITE, [0.5, 0, 0]); for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.018, 0.018, 0.34 - i * 0.03, 6), WHITE, [-0.28 + i * 0.12, 0.02, 0], [0.5, 0, 0.25]); };
    for (let i = 0; i < 8; i++) bone(-1.9 + (i % 4) * 0.62 + (i > 3 ? 0.3 : 0), i > 3 ? 1.25 : 0.75, 0.55, 0.3 - i * 0.12);
    const { add } = thing(s, [1.35, 0.86, 1.05], { turn: -0.2, size: 1.1 }); // the ribs of the ox
    add(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8).rotateZ(Math.PI / 2), WHITE, [0, 0.5, 0]); for (let i = 0; i < 6; i++) add(new THREE.TorusGeometry(0.27, 0.03, 8, 20, Math.PI * 1.55).rotateZ(Math.PI * 0.72).rotateY(Math.PI / 2), WHITE, [-0.42 + i * 0.17, 0.25, 0]);
    barrel(s, [-1.6, 0, 2.0], { size: 0.7 }); barrel(s, [-0.6, 0.27, 2.2], { size: 0.7, lean: Math.PI / 2 - 0.05, turn: 0.5 }); barrel(s, [1.5, 0, 2.0], { size: 0.7 });
    return done(s);
  },
  /** On the ground, without his pose, with a slice of cake. */
  async 'thrym-fim'() {
    const s = stage([0, 1.4, 7.2], [0, 1.3, 0], { fov: 37, sky: [0.95, 0.4], sun: [-4, 5, 6] });
    ground(s, SNOW, { flat: 4 });
    peaks(s, -40, 8, 14, 2);
    await actor(s, 'thrym', 1.5, [-0.55, 0, -0.4], 0.25, 'down', { steps: 60, t: 0.1 });
    cake(s, [1.5, 0, 1.3], 0.72);
    s.put(new THREE.CylinderGeometry(0.3, 0.24, 0.05, 28), IRON, [0.5, 0.03, 1.7]);
    const slice = new THREE.Shape([[0, 0], [0.34, -0.12], [0.34, 0.12]].map(([a, b]) => new THREE.Vector2(a, b)));
    s.put(new THREE.ExtrudeGeometry(slice, { depth: 0.24, bevelEnabled: false }).rotateX(-Math.PI / 2), WHITE, [0.36, 0.06, 1.7]); s.put(new THREE.SphereGeometry(0.06, 10, 8), RED, [0.58, 0.34, 1.7]);
    return done(s);
  },
};
const flat = () => new THREE.MeshBasicMaterial({ color: 0xffb020 });
