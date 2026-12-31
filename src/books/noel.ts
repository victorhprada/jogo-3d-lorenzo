// The pictures of the book of the Noel Malandro: his December, and the kind man of Myra.
import * as THREE from 'three';
import { dice, strand } from '../missions/bodies/sculpt.ts';
import type { Picture } from './engraving.ts';
import { skyline } from './island.ts';
import { beast, BLACK, cloud, COAT, flat, folk, GOLD, GREEN, present, RED, roof, thing, WHITE } from './props.ts';
import { actor, DARK, done, ground, hall, pine, plain, SNOW, stage, STONE, WOOD, type Stage } from './studio.ts';

const soft = (color: number) => plain(color, { flatShading: false }), BLUE = soft(0x2f6fc0), PURPLE = soft(0x7a3aa8);
/** Snow in the air. */
const flakes = ({ put }: Stage, seed: number, count = 60, [w, h]: [number, number] = [4, 4.5]) => { const roll = dice(seed); for (let i = 0; i < count; i++) put(new THREE.SphereGeometry(roll(0.015, 0.035), 8, 6), flat(0xffffff, 3), [roll(-w / 2, w / 2), roll(0.2, h), roll(-2, 1.4)]).castShadow = false; };
const heap = (s: Stage, spots: [number, number, number, number, number][]) => spots.forEach(([x, y, z, w, h], i) => present(s, [x, y, z], w, h, [RED, GREEN, BLUE, GOLD, PURPLE, WHITE][i % 6], [GOLD, WHITE, GOLD, RED, WHITE, RED][i % 6], { turn: (i * 1.7) % 1 - 0.5 }));

export const NOEL: Record<string, () => Promise<Picture>> = {
  /** The cover: too cool for Christmas. */
  async 'noel-capa'() {
    const s = stage([0, 1.0, 6], [0, 1.32, 0], { sky: [0.5, 0.05], sun: [-4, 5, 6] });
    s.stars(80, 4); s.moon(0.1, 0.28, 0.58);
    ground(s, SNOW, { flat: 3 });
    for (const [x, z, h, k] of [[-2.2, -3, 3, 1], [2.3, -3, 3.3, 2]]) pine(s, [x, 0, z], h, k);
    await actor(s, 'noel', 1.22, [0, 0, 0], 0.2, 'idle', { steps: 40 });
    heap(s, [[-1.15, 0, 0.7, 0.55, 0.45], [1.25, 0, 0.6, 0.5, 0.6], [-1.6, 0, 0.1, 0.45, 0.4]]);
    return done(s);
  },
  /** Behind a mountain of parcels. */
  async 'noel-cansado'() {
    const s = stage([0, 1.6, 6.6], [0, 1.4, 0], { sky: [0.85, 0.4], sun: [-4, 5, 6] });
    s.put(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), WOOD); s.put(new THREE.PlaneGeometry(30, 12), soft(0xb9b2aa), [0, 5, -2.6]);
    s.put(new THREE.BoxGeometry(1.5, 1.5, 0.08), WOOD, [1.35, 2.35, -2.55]); s.put(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ color: 0x0a1020 }), [1.35, 2.35, -2.5]); for (const [w, h] of [[0.06, 1.4], [1.4, 0.06]]) s.put(new THREE.BoxGeometry(w, h, 0.05), WOOD, [1.35, 2.35, -2.47]);
    await actor(s, 'noel', 1.15, [-0.2, 0, -0.4], 0.1, 'down', { steps: 60, t: 0.6 });
    heap(s, [[-1.75, 0, -0.9, 0.85, 0.75], [-1.7, 0.85, -0.95, 0.65, 0.6], [-1.75, 1.55, -0.95, 0.5, 0.45], [1.55, 0, -0.9, 0.9, 0.7], [1.6, 0.82, -0.95, 0.6, 0.5], [-1.5, 0, 0.6, 0.6, 0.5], [1.45, 0, 0.55, 0.6, 0.45], [0.85, 0, 1.5, 0.42, 0.35], [-0.85, 0, 1.5, 0.45, 0.4], [1.6, 1.42, -0.95, 0.42, 0.4]]);
    return done(s);
  },
  /** Swinging along the street, with a parcel that smokes. */
  async 'noel-oculos'() {
    const s = stage([0.2, 0.9, 6.2], [0.15, 1.35, 0], { fov: 36, sky: [0.4, 0.04], sun: [-4, 5, 6] });
    ground(s, SNOW, { flat: 5 });
    skyline(s, -15, -11, 11, 5, 9, 5, 0, 0.45);
    await actor(s, 'noel', 1.25, [-0.35, 0, 0], 0.35, 'walk', { steps: 21, speed: 4 });
    present(s, [1.15, 0, 0.6], 0.62, 0.55, PURPLE, GOLD, { turn: 0.4 });
    const { add } = thing(s, [1.15, 0.95, 0.6]), star = new THREE.Shape(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.283, r = i % 2 ? 0.2 : 0.42; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }));
    add(new THREE.ShapeGeometry(star), flat(0xffb020, 1.4), [0, 0.1, 0]); add(new THREE.ShapeGeometry(star).scale(0.55, 0.55, 1), flat(0xff5a10, 1.4), [0, 0.1, 0.02]);
    cloud(s, [1.2, 1.4, 0.2], 0.3, 4);
    flakes(s, 3);
    return done(s);
  },
  /** Footprints that lead nowhere. */
  async 'noel-pegadas'() {
    const s = stage([0, 4.2, 7.6], [0, 0.35, 0], { fov: 34, sky: [0.95, 0.5], sun: [-5, 4, 2] });
    ground(s, SNOW, { flat: 9, rise: 0.4 });
    for (const [x, z, h, k] of [[-3.2, -3.5, 2.6, 1], [3.3, -2.8, 2.8, 2], [-2.2, -6, 3, 3], [2.4, -6.4, 3, 4]]) pine(s, [x, 0, z], h, k);
    hall(s, [0.3, 0, -5.6], 1.0, 0.2);
    // Three loops, and a last step.
    const line = Array.from({ length: 74 }, (_, i) => { const k = i / 73, a = k * 6.283 * 3 + 1.2, r = 1.75 - k * 1.0; return k < 0.12 ? [2.9 - k * 9, 2.6 - k * 7] : [Math.cos(a) * r * 1.2 - 0.1, Math.sin(a) * r + 0.35]; });
    line.forEach(([x, z], i) => { const [nx, nz] = line[Math.min(i + 1, line.length - 1)], a = Math.atan2(nx - x, nz - z), side = i % 2 ? 0.09 : -0.09, m = s.put(new THREE.CircleGeometry(0.075, 14).scale(0.75, 1.5, 1).rotateX(-Math.PI / 2), DARK, [x + Math.cos(a) * side, 0.015, z - Math.sin(a) * side]); m.rotation.y = a; m.castShadow = false; });
    const { add } = thing(s, [-0.05, 0.02, 0.15], { turn: 0.5, size: 1.5 }); // the hat, all that is left
    add(new THREE.TorusGeometry(0.2, 0.065, 12, 28).rotateX(Math.PI / 2), WHITE, [0, 0.06, 0]); add(strand([[0, 0.05, 0], [0.02, 0.28, 0], [0.16, 0.42, 0.04], [0.32, 0.32, 0.1]], [0.19, 0.14, 0.08, 0.03]), RED); add(new THREE.SphereGeometry(0.07, 14, 10), WHITE, [0.35, 0.28, 0.11]);
    return done(s);
  },
  /** A bag of gold through the window. */
  async 'noel-nicolau'() {
    const s = stage([0, 1.7, 6.4], [0, 1.55, 0], { fov: 38, sky: [0.3, 0.02], sun: [-4, 5, 6] });
    s.stars(70, 9); s.moon(-0.62, 0.66, 0.2);
    s.put(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), STONE);
    s.put(new THREE.BoxGeometry(2.6, 3, 2.4), WHITE, [1.6, 1.5, -1.0]); s.put(new THREE.CylinderGeometry(0.1, 0.1, 2.9, 12).rotateZ(Math.PI / 2), soft(0xb0563a), [1.6, 3.05, 0.2]);
    s.put(new THREE.BoxGeometry(1.0, 1.15, 0.1), WOOD, [1.2, 1.75, 0.22]); s.put(new THREE.PlaneGeometry(0.82, 0.97), flat(0xffb52e, 1.1), [1.2, 1.75, 0.285]); for (const x of [0.52, 1.88]) s.put(new THREE.BoxGeometry(0.42, 1.1, 0.06), WOOD, [x, 1.75, 0.34]).rotation.y = x < 1 ? 0.5 : -0.5;
    for (const [x, y] of [[0.98, 1.5], [1.24, 1.46], [1.46, 1.52]]) { s.put(new THREE.SphereGeometry(0.1, 16, 12), DARK, [x, y + 0.13, 0.3]); s.put(new THREE.SphereGeometry(0.15, 16, 12).scale(1, 0.8, 0.5), DARK, [x, y - 0.09, 0.3]); }
    for (const [x, z, w, h] of [[-3.4, -5, 2.2, 2.6], [-1.3, -7, 2.4, 3.2]]) { s.put(new THREE.BoxGeometry(w, h, 2), WHITE, [x, h / 2, z]); s.put(new THREE.SphereGeometry(w * 0.42, 24, 14, 0, 6.283, 0, Math.PI / 2), STONE, [x, h, z]); }
    folk(s, [-0.75, 0, 0.7], { turn: 0.95, size: 1.18, cloth: RED, beard: WHITE, hair: WHITE, hat: 'mitre', hands: [[0.38, 1.6, 0.4], [-0.3, 1.0, 0.3]] });
    const bag = thing(s, [0.45, 2.15, 0.75], { lean: -0.35 }); bag.add(new THREE.SphereGeometry(0.17, 20, 14).scale(1, 0.95, 1), soft(0xb06a26)); bag.add(new THREE.CylinderGeometry(0.11, 0.05, 0.12, 14), soft(0xb06a26), [0, 0.2, 0]); bag.add(new THREE.TorusGeometry(0.055, 0.018, 8, 18).rotateX(Math.PI / 2), GOLD, [0, 0.15, 0]);
    for (const [x, y] of [[0.05, 1.98], [0.2, 2.28], [0.75, 1.9]]) s.put(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16).rotateX(1.2), GOLD, [x, y, 0.8]);
    return done(s);
  },
  /** On the roofs of Holland. */
  async 'noel-cavalo'() {
    const s = stage([0, 1.9, 9.5], [-0.1, 1.75, 0], { fov: 37, sky: [0.45, 0.04], sun: [-4, 5, 6] });
    s.stars(70, 12); s.moon(0.45, 0.5, 0.3);
    roof(s, [0, 1.2, -0.6], 7, 3.4, 0.75, soft(0xb0563a));
    s.put(new THREE.BoxGeometry(0.75, 1.5, 0.6), soft(0xa8776a), [-2.0, 1.35, -0.2]); s.put(new THREE.BoxGeometry(0.88, 0.16, 0.72), WHITE, [-2.0, 2.1, -0.2]); cloud(s, [-2.1, 2.5, -0.4], 0.45, 3);
    // Narrow houses with steps on their gables.
    for (const [x, h] of [[-3.4, 1.6], [-0.7, 1.2], [2.9, 1.7]]) for (let i = 0; i < 4; i++) s.put(new THREE.BoxGeometry(2 - i * 0.48, 0.42, 0.3), i % 2 ? WHITE : soft(0xc9bdb0), [x, h + i * 0.42, -5]);
    beast(s, [0.65, 1.25, -0.5], { turn: 1.35, size: 1.35, leg: 0.8, neck: [0.62, 0.32], head: 0.33, mane: soft(0xd8dce4), tail: 0.55, gait: 1.1, skin: WHITE });
    folk(s, [0.5, 2.05, -0.45], { turn: 1.2, size: 0.95, cloth: RED, beard: WHITE, hair: WHITE, hat: 'mitre', hands: [[0.25, 1.15, 0.5], [-0.42, 1.25, 0.2]] });
    // A shoe with a carrot, waiting on a sill.
    const shoe = thing(s, [-0.9, 0.12, 2.7], { turn: 0.6, size: 1.05 }); s.put(new THREE.BoxGeometry(2.4, 0.14, 0.9), WOOD, [-0.9, 0.04, 2.7]);
    shoe.add(new THREE.SphereGeometry(0.2, 20, 14).scale(0.8, 0.65, 1.7), GOLD, [0, 0.13, 0.12]); shoe.add(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 18), GOLD, [0, 0.2, -0.08]); shoe.add(new THREE.CircleGeometry(0.12, 18).rotateX(-Math.PI / 2), BLACK, [0, 0.285, -0.08]);
    shoe.add(new THREE.ConeGeometry(0.075, 0.5, 14).rotateX(Math.PI), soft(0xf07a1a), [0, 0.42, -0.08], [0, 0, 0.2]); for (const a of [-0.4, 0, 0.4]) shoe.add(new THREE.ConeGeometry(0.03, 0.24, 6), GREEN, [-0.05 - a * 0.12, 0.76, -0.08], [0, 0, a + 0.2]);
    return done(s);
  },
  /** The three kings, the star, and an old lady on a broom. */
  async 'noel-mundo'() {
    const s = stage([0, 1.5, 7.2], [0, 1.75, 0], { fov: 37, sky: [0.45, 0.04], sun: [-4, 5, 6] });
    s.stars(80, 5);
    ground(s, soft(0xd8d2c6), { flat: 4, rise: 0.7 });
    const star = new THREE.Shape(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283, r = i % 2 ? 0.13 : i % 4 ? 0.32 : 0.62; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }));
    s.put(new THREE.ShapeGeometry(star), flat(0xffb520, 1.5), [-1.0, 3.4, -1]).castShadow = false;
    for (const [x, z, t, cloth, beard, k] of [[-1.35, 0.3, 0.3, RED, WHITE, 1.05], [-0.1, 0.55, 0.05, BLUE, DARK, 1.0], [1.15, 0.3, -0.25, GREEN, soft(0x9a5a3a), 1.08]] as const) { folk(s, [x, 0, z], { turn: t, size: k, cloth, beard, hair: beard, hat: 'crown', hands: [[0.13, 1.05, 0.4], [-0.13, 1.05, 0.4]] }); present(s, [x + Math.sin(t) * 0.45, 1.05 * k, z + 0.47], 0.24, 0.18, GOLD, RED); }
    // The Befana.
    const broom = thing(s, [1.0, 2.85, -0.4], { lean: 0.22 }); broom.add(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 8).rotateZ(Math.PI / 2), WOOD); broom.add(new THREE.ConeGeometry(0.17, 0.55, 12).rotateZ(-Math.PI / 2), GOLD, [0.95, 0, 0]);
    folk(s, [1.0, 2.65, -0.4], { turn: -1.0, size: 0.62, cloth: PURPLE, hair: WHITE, hat: 'hood', hands: [[-0.3, 0.45, 0.5], [0.3, 0.5, 0.45]] });
    broom.add(new THREE.SphereGeometry(0.24, 18, 14).scale(1, 1.1, 1), soft(0xb06a26), [0.5, 0.32, -0.1]);
    return done(s);
  },
  /** Somebody gave him a present, at last. */
  async 'noel-fim'() {
    const s = stage([0, 1.2, 5.8], [0.2, 1.2, 0], { fov: 36, sky: [0.9, 0.35], sun: [-4, 5, 6] });
    ground(s, SNOW, { flat: 4 });
    for (const [x, z, h, k] of [[-2.5, -4, 3, 1], [2.6, -4, 3.4, 5], [-1.2, -8, 3.4, 3]]) pine(s, [x, 0, z], h, k);
    await actor(s, 'noel', 1.15, [-0.5, 0, -0.1], 0.45, 'idle', { steps: 40 });
    folk(s, [1.15, 0, 0.4], { turn: -0.95, size: 0.72, cloth: COAT, hair: soft(0x7a4a2a), hands: [[-0.16, 1.05, 0.5], [0.16, 1.05, 0.5]] });
    present(s, [0.72, 0.74, 0.7], 0.36, 0.3, GREEN, GOLD, { turn: 0.4 });
    flakes(s, 8, 50, [4, 3]);
    return done(s);
  },
};
