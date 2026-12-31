// The pictures of the book of Thjazi: the eagle on his peak, and the myth of the apples of Iduna.
import * as THREE from 'three';
import { dice } from '../missions/bodies/sculpt.ts';
import { createBird } from './bird.ts';
import type { Picture } from './engraving.ts';
import { apple, beast, cloud, COAT, fire, flat, folk, GOLD, GREEN, nut, RED, SKIN, thing, WHITE } from './props.ts';
import { actor, DARK, done, ground, hall, IRON, peaks, pine, plain, rock, SNOW, stage, WOOD, type At, type Stage } from './studio.ts';

const nest = ({ put }: Stage, [x, y, z]: At, r: number, seed = 2) => { const roll = dice(seed); for (let i = 0; i < 130; i++) { const a = roll(0, 6.283), m = put(new THREE.CylinderGeometry(0.03, 0.045, r * roll(0.8, 1.3), 6), i % 2 ? WOOD : DARK, [x + Math.cos(a) * r * roll(0.8, 1.08), y + roll(0, r * 0.42), z + Math.sin(a) * r * roll(0.8, 1.08)]); m.rotation.set(Math.PI / 2 + roll(-0.25, 0.25), 0, a + roll(-0.5, 0.5)); } };
const wall = (s: Stage, y: number, z: number) => { for (let i = 0; i < 11; i++) { s.put(new THREE.BoxGeometry(0.96, 1.7, 0.7), COAT, [(i - 5) * 0.98, y, z]); if (i % 2) s.put(new THREE.BoxGeometry(0.96, 0.4, 0.7), COAT, [(i - 5) * 0.98, y + 1.05, z]); } };

export const THJAZI: Record<string, () => Promise<Picture>> = {
  /** The cover: wings from side to side. */
  async 'thjazi-capa'() {
    const s = stage([0, 0.9, 10], [0, 2.1, 0], { sky: [0.8, 0.15], sun: [-4, 6, 6] });
    s.moon(0, 0.3, 0.6);
    peaks(s, -34, 7, 12, 6);
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), SNOW, [0, -1.6, 0]);
    rock(s, [0, -0.9, 0], [1.9, 1.1, 1.4], 3);
    await actor(s, 'thjazi', 1.62, [0, 0.4, 0], 0.12, 'idle', { steps: 40 });
    return done(s);
  },
  /** The nest on the coldest peak. */
  async 'thjazi-ninho'() {
    const s = stage([0, 1.7, 11], [0, 1.6, 0], { sky: [0.9, 0.3], sun: [-5, 6, 5] });
    peaks(s, -32, 6, 13, 8);
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), SNOW, [0, -4, 0]);
    const peak = new THREE.ConeGeometry(3.4, 6, 13, 9), p = peak.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(Math.round(p.getX(i) * 20) * 1.3 + p.getY(i) * 4) * 0.13; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } peak.computeVertexNormals();
    s.put(peak, SNOW, [0, -2.9, 0]);
    s.put(new THREE.CylinderGeometry(1.35, 0.9, 0.6, 20), DARK, [0, 0.05, 0]);
    nest(s, [0, 0.1, 0], 1.55);
    await actor(s, 'thjazi', 1.3, [0, 0.35, 0], 0.4, 'idle', { steps: 40 });
    cloud(s, [-2.6, 3.6, -3], 0.8, 2); cloud(s, [2.9, -0.4, -1], 0.9, 3); cloud(s, [-2.9, -0.7, 0.6], 0.9, 5);
    return done(s);
  },
  /** Something small in a very big claw. */
  async 'thjazi-noz'() {
    const s = stage([0.3, 0.3, 9], [0, 1.75, 0], { fov: 35, sky: [0.85, 0.25], sun: [-4, 5, 6] });
    await actor(s, 'thjazi', 1.45, [-0.1, 1.0, 0], 0.3, 'fly', { steps: 50, speed: 8 });
    nut(s, [-0.12, 1.02, 0.62], { size: 0.7, turn: 0.4 });
    for (const [x, y, z, k, n] of [[-2.8, 0.2, -3, 1.1, 1], [2.7, 0, -3, 1.1, 2], [0.2, -1.1, -4, 1.4, 3]]) cloud(s, [x, y, z], k, n);
    for (const [x, y, k] of [[-1.6, 0.2, 0.3], [-2.2, 1.0, 0.24]]) apple(s, [x, y - 0.3, 0.8], k, RED);
    return done(s);
  },
  /** The morning after: canes and white beards. */
  async 'thjazi-velhinhos'() {
    const s = stage([0, 1.3, 5.6], [0, 1.1, 0], { fov: 36, sky: [0.95, 0.5], sun: [-4, 5, 6] });
    ground(s, SNOW, { flat: 5 });
    hall(s, [-3.2, 0, -11], 1.2, 0.4); hall(s, [2.9, 0, -13], 1.2, -0.4);
    const cane = (x: number, z: number, h: number) => { s.put(new THREE.CylinderGeometry(0.025, 0.025, h, 8), WOOD, [x, h / 2, z]); s.put(new THREE.TorusGeometry(0.08, 0.025, 8, 16, Math.PI), WOOD, [x - 0.08, h, z]); };
    folk(s, [-1.05, 0, 0], { turn: 0.35, size: 1.12, tilt: 0.14, beard: WHITE, hair: WHITE, hands: [[0.35, 1.0, 0.42], [-0.3, 1.0, -0.12]] }); cane(-0.55, 0.45, 1.05);
    folk(s, [1.1, 0, 0.1], { turn: -0.4, size: 1.05, tilt: 0.16, beard: WHITE, hair: WHITE, cloth: plain(0x9a5a3a, { flatShading: false }), hands: [[-0.35, 1.0, 0.42], [0.3, 1.0, -0.12]] }); cane(0.6, 0.62, 1.0);
    // The watchman looks for his glasses, which are on his forehead.
    const guard = folk(s, [0.05, 0, -0.75], { size: 1.3, beard: WHITE, hair: WHITE, cloth: plain(0xb9c1cc, { flatShading: false }), hands: [[0.4, 1.45, 0.25], [-0.4, 1.45, 0.25]] });
    for (const x of [-0.075, 0.075]) guard.add(new THREE.TorusGeometry(0.055, 0.014, 8, 22), GOLD, [x, 1.72, 0.15], [-0.45, 0, 0]);
    guard.add(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 6).rotateZ(Math.PI / 2), GOLD, [0, 1.72, 0.155]);
    s.put(new THREE.CylinderGeometry(0.36, 0.26, 0.28, 20, 1, true), WOOD, [0.02, 0.14, 0.95]); s.put(new THREE.CircleGeometry(0.27, 20).rotateX(-Math.PI / 2), DARK, [0.02, 0.03, 0.95]);
    return done(s);
  },
  /** An ox on the fire, and somebody who laughs in the tree. */
  async 'thjazi-boi'() {
    const s = stage([0, 1.7, 9.4], [0, 2.0, 0], { fov: 37, sky: [0.75, 0.2], sun: [-5, 6, 5] });
    ground(s, SNOW, { flat: 5 });
    for (const [x, z, h, k] of [[-3.4, -6, 4.6, 1], [3.8, -7, 5, 2]]) pine(s, [x, 0, z], h, k);
    // An oak without leaves, with the eagle on a bough.
    const bough = (line: At[], r: number) => s.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line.map((q) => new THREE.Vector3(...q))), 30, r, 10), DARK);
    bough([[1.9, -0.2, -1.6], [2.0, 1.2, -1.6], [1.8, 2.6, -1.6], [2.2, 4.6, -1.6]], 0.24); bough([[1.85, 2.2, -1.6], [1.0, 2.45, -1.3], [0, 2.4, -1.2], [-1.2, 2.7, -1.3]], 0.12); bough([[2.0, 3.0, -1.6], [2.8, 3.6, -1.6], [3.4, 4.6, -1.7]], 0.1);
    await actor(s, 'thjazi', 0.82, [0.35, 2.45, -1.15], -0.1, 'idle', { steps: 40 });
    fire(s, [-0.2, 0, 0.7], 1.05, 3);
    for (const x of [-1.45, 1.05]) { s.put(new THREE.CylinderGeometry(0.05, 0.06, 1.75, 8), WOOD, [x, 0.85, 0.7]); }
    s.put(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 8).rotateZ(Math.PI / 2), WOOD, [-0.2, 1.62, 0.7]);
    beast(s, [-0.2, 2.35, 0.7], { turn: Math.PI / 2, lean: Math.PI, size: 1.0, horns: 'ox', fat: 0.27, leg: 0.4, neck: [0.12, 0.26], skin: plain(0xb0a79c, { flatShading: false }) });
    await actor(s, 'loki', 0.92, [-2.0, 0.12, 0.9], 0.8, 'aim', { steps: 40 });
    folk(s, [1.85, 0, 1.2], { turn: -0.7, size: 0.98, beard: WHITE, hair: WHITE, hands: [[-0.3, 1.1, 0.4], [0.3, 1.1, 0.35]] });
    return done(s);
  },
  /** A falcon, a nut, and a shadow behind. */
  async 'thjazi-falcao'() {
    const s = stage([0, 1.2, 9], [0, 1.55, 0], { fov: 35, sky: [0.9, 0.25], sun: [-4, 5, 6] });
    peaks(s, -34, 5, 9, 3); s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), SNOW, [0, -3, 0]);
    await actor(s, 'thjazi', 1.5, [0.75, 1.5, -2.6], -0.35, 'fly', { steps: 50, speed: 8 });
    const falcon = createBird({ open: 1, lift: 0.35, tucked: true, back: -0.8, side: 0.4 });
    falcon.position.set(-0.95, 0.05, 1.8); falcon.rotation.set(-0.85, -0.35, 0.18, 'YXZ'); falcon.scale.setScalar(1.45); s.scene.add(falcon);
    nut(s, [-0.62, 0.1, 2.3], { size: 0.26, turn: 0.4 });
    cloud(s, [-2.9, 3.2, -4], 0.9, 4); cloud(s, [2.6, -0.4, -1.5], 0.9, 7);
    return done(s);
  },
  /** Fires on the wall, and two new stars. */
  async 'thjazi-estrelas'() {
    const s = stage([0, 1.0, 9], [0, 2.1, 0], { fov: 36, sky: [0.35, 0.02], sun: [-3, 5, 5] });
    s.stars(90, 6);
    ground(s, SNOW, { flat: 5 });
    wall(s, 0.85, -0.6);
    for (const [x, k] of [[-1.95, 1], [0, 2], [1.95, 3]]) fire(s, [x, 1.7, -0.35], 1.15, k);
    folk(s, [0.85, 0, 1.6], { turn: Math.PI - 0.4, size: 0.95, hair: WHITE, eyes: false, hands: [[-0.35, 1.95, 0.25]] });
    const star = (x: number, y: number, r: number) => { const shape = new THREE.Shape(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283, k = i % 2 ? 0.2 : i % 4 ? 0.5 : 1; return new THREE.Vector2(Math.cos(a) * r * k, Math.sin(a) * r * k); })); s.put(new THREE.ShapeGeometry(shape), flat(0xffb520, 1.5), [x, y, -3]).castShadow = false; };
    star(-0.95, 4.35, 0.6); star(0.95, 4.35, 0.6);
    return done(s);
  },
  /** Behind the curtain, the feet of the gods. */
  async 'thjazi-pes'() {
    const s = stage([0, 1.25, 6], [0, 1.2, 0], { fov: 33, sky: [0.95, 0.5], sun: [-4, 5, 7] });
    s.put(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), SNOW);
    const g = new THREE.PlaneGeometry(4.6, 2.1, 160, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 8) * 0.07); g.computeVertexNormals();
    s.put(g, RED, [0, 1.62, -0.7]); s.put(new THREE.CylinderGeometry(0.04, 0.04, 5, 10).rotateZ(Math.PI / 2), GOLD, [0, 2.72, -0.7]);
    const feet = (x: number, k: number, skin: THREE.Material) => { for (const side of [-1, 1]) { const { add } = thing(s, [x + side * 0.12 * k, 0, -0.6], { size: k, turn: side * 0.18 }); add(new THREE.CylinderGeometry(0.075, 0.06, 0.7, 14), skin, [0, 0.4, -0.05]); add(new THREE.SphereGeometry(0.1, 18, 12).scale(0.85, 0.6, 1.75), skin, [0, 0.06, 0.08]); for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(i === (side > 0 ? 0 : 4) ? 0.036 : 0.026, 10, 8), skin, [(i - 2) * 0.037, 0.045, 0.25 - Math.abs(i - (side > 0 ? 1 : 3)) * 0.012]); } };
    feet(-0.65, 1.0, SKIN); feet(0.1, 1.2, plain(0x8a6a50, { flatShading: false })); feet(0.8, 1.0, WHITE); feet(1.65, 1.1, plain(0xb08a6a, { flatShading: false }));
    // The shiny ones.
    for (const [x, y] of [[0.52, 0.42], [1.1, 0.5], [1.12, 0.16]]) for (const a of [0, Math.PI / 2]) s.put(new THREE.BoxGeometry(0.02, 0.15, 0.01), GOLD, [x, y, -0.2]).rotation.z = a;
    const skadi = folk(s, [-1.35, 0, 0.7], { turn: Math.PI - 0.75, size: 0.98, cloth: COAT, hair: DARK, hat: 'helmet', eyes: false, hands: [[-0.42, 1.1, 0.3], [0.3, 1.45, 0.25]] });
    skadi.add(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 8), WOOD, [-0.42, 1.1, 0.34]); skadi.add(new THREE.ConeGeometry(0.06, 0.26, 4), IRON, [-0.42, 2.32, 0.34]);
    return done(s);
  },
  /** Apples for everybody. */
  async 'thjazi-fim'() {
    const s = stage([0, 1.4, 7.4], [0, 1.55, 0], { sky: [0.95, 0.4], sun: [-4, 5, 6] });
    ground(s, SNOW, { flat: 4 });
    peaks(s, -40, 7, 13, 16);
    await actor(s, 'thjazi', 1.35, [0.75, 0, -1], -0.25, 'idle', { steps: 40 });
    folk(s, [-1.2, 0, 0.6], { turn: 0.55, size: 0.98, cloth: GREEN, hair: GOLD, hands: [[0.35, 1.05, 0.5], [-0.3, 1.0, 0.4]] });
    apple(s, [-0.62, 1.05, 0.95], 0.24, RED);
    s.put(new THREE.CylinderGeometry(0.42, 0.3, 0.36, 24, 1, true), WOOD, [-0.35, 0.18, 1.5]);
    for (const [x, y, z] of [[-0.55, 0.24, 1.5], [-0.2, 0.24, 1.6], [-0.36, 0.26, 1.3], [-0.38, 0.42, 1.5], [0.35, 0, 1.75], [-1.05, 0, 1.75]]) apple(s, [x, y, z], 0.26, RED);
    return done(s);
  },
};
