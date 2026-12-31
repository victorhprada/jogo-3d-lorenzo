// The pictures of the book of the Carcará: the hero over Porto Áureo, and the real bird in the dry backlands of Brazil.
import * as THREE from 'three';
import { dice, strand } from '../missions/bodies/sculpt.ts';
import { createBird, type Pose } from './bird.ts';
import type { Picture } from './engraving.ts';
import { cactus, hero, PALE, palm, PANE, print, ship, skyline, tower, WALL } from './island.ts';
import { DARK, ground, plain, rock, SNOW, stage, STONE, type At, type Stage } from './studio.ts';

function bird(s: Stage, at: At, size: number, turn: number, pose: Pose = {}, tilt: [number, number] = [0, 0]) {
  const made = createBird(pose);
  made.position.set(...at);
  made.rotation.set(tilt[0], turn, tilt[1], 'YXZ');
  made.scale.setScalar(size);
  s.scene.add(made);
  return made;
}
/** Ground split by the drought: plates with dark gaps between them. */
function cracked(s: Stage, half = 17, seed = 4) {
  s.put(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), SNOW, [0, -0.09, 0]);
  s.put(new THREE.PlaneGeometry(half * 2, half * 2).rotateX(-Math.PI / 2), PANE, [0, -0.08, 0]);
  const roll = dice(seed), step = 0.95, spots = new Map<string, [number, number]>(), key = (i: number, j: number) => `${i},${j}`;
  for (let i = -19; i <= 19; i++) for (let j = -19; j <= 19; j++) spots.set(key(i, j), [i * step + roll(-0.33, 0.33), j * step + roll(-0.33, 0.33)]);
  for (let i = -18; i < 18; i++) for (let j = -18; j < 18; j++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => spots.get(key(a, b))!), mx = c.reduce((t, p) => t + p[0], 0) / 4, mz = c.reduce((t, p) => t + p[1], 0) / 4;
    if (Math.abs(mx) > half - 0.6 || Math.abs(mz) > half - 0.6) continue;
    const plate = new THREE.Shape(c.map(([a, b]) => new THREE.Vector2(mx + (a - mx) * 0.88, -(mz + (b - mz) * 0.88))));
    s.put(new THREE.ExtrudeGeometry(plate, { depth: 0.07, bevelEnabled: false }).rotateX(-Math.PI / 2), SNOW, [0, -0.075, 0]);
  }
}

export const CARCARA: Record<string, () => Promise<Picture>> = {
  /** The cover: the hero in the air before the sun, and the bird over him. */
  async 'carcara-capa'() {
    const s = stage([0, 1.0, 6.9], [0, 1.72, 0], { sky: [0.55, 0.16], sun: [-4, 5, 6] });
    skyline(s, -22, -17, 17, 5, 10, 5, -9.5);
    await hero(s, 'carcara', [0, 0.1, 0], { act: 'hover', turn: -0.35 });
    bird(s, [0, 2.42, -0.7], 1.35, 0, { open: 1, lift: 0.3, back: -0.8, side: 0.7 }, [-0.85, 0]);
    return print(s, [0, 0.34, 0.56]);
  },
  /** A street at dusk: somebody looks up. */
  async 'carcara-naves'() {
    const s = stage([0.7, 0.9, 5.2], [0, 2.45, 0], { fov: 50, sky: [0.95, 0.4], sun: [4, 6, 4] });
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE);
    for (let i = 0; i < 6; i++) { tower(s, [-5.4 - i * 0.2, 0, -2 - i * 5], 4.4, 9 + ((i * 5) % 7), 3 + i * 5, { pane: 0.6 }); tower(s, [5.6 + i * 0.2, 0, -4 - i * 5], 4.4, 11 + ((i * 3) % 8), 4 + i * 7, { pane: 0.6 }); }
    await hero(s, 'carcara', [0.1, 0, 0.9], { turn: Math.PI - 0.25, bare: true, head: [0.5, 0, 0] });
    for (const [x, y, z, k, t] of [[0.15, 4.5, -2.5, 0.55, 0.2], [-1.75, 8.6, -7, 0.6, 0.5], [1.7, 9.6, -8, 0.6, -0.4]] as const) await ship(s, 'ferrao', [x, y, z], k, t, 0.15);
    return print(s, [0.02, 0.12, 0.4]);
  },
  /** The whole armour, just closed, on a roof at night, with the light of the moon behind the reactor. */
  async 'carcara-armadura'() {
    const s = stage([0, 0.62, 5.1], [0, 0.99, 0], { fov: 25, sun: [-3, 5, 7] });
    s.put(new THREE.BoxGeometry(12, 0.5, 5), STONE, [0, -0.25, -1]);
    skyline(s, -24, -18, 18, 3, 8, 31, -4, 0.35);
    await hero(s, 'carcara', [0, 0, 0], { turn: -0.12 });
    return print(s, [0, 0.36, 0.62], true);
  },
  /** High over the island. */
  async 'carcara-voo'() {
    const s = stage([1.2, 1.7, 4.6], [0, 0.72, 0], { fov: 38, sky: [0.95, 0.35], sun: [-1, 3, 6] });
    s.put(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), PALE, [0, -26, 0]);
    skyline(s, -46, -34, 34, 14, 25, 3, -26); skyline(s, -32, -24, 24, 9, 22, 11, -26); skyline(s, -20, -14, 15, 6, 17, 17, -26); skyline(s, -11, -10, 10, 6, 15, 23, -26);
    await hero(s, 'carcara', [-0.25, 0.3, 0], { act: 'fly', turn: 0.8, size: 1.15, tilt: [0.32, 0, 0.12] });
    return print(s, [0.1, 0.35, 0.5]);
  },
  /** With Estrondo, back to back on a roof at night. */
  async 'carcara-dupla'() {
    const s = stage([0, 1.0, 5.4], [0, 1.4, 0], { sky: [0.3, 0], sun: [-3, 5, 6] });
    s.put(new THREE.BoxGeometry(6, 0.5, 4), STONE, [0, -0.25, -0.4]);
    skyline(s, -20, -14, 14, 5, 12, 13, -6, 0.45);
    await hero(s, 'carcara', [-0.68, 0, 0.1], { turn: -0.35 });
    await hero(s, 'estrondo', [0.7, 0, -0.15], { turn: 0.4 });
    return print(s, [0, 0.5, 0.42], true);
  },
  /** A portrait of the real bird. */
  async 'carcara-ave'() {
    const s = stage([1.15, 1.02, 1.85], [0.0, 0.77, 0.08], { fov: 28, sky: [0.95, 0.62], sun: [3, 5, 6], ambient: 0.8 });
    bird(s, [0, 0, 0], 1, -0.35, { side: 0.35, back: -0.1 });
    ground(s, SNOW, { flat: 30, y: -0.05 });
    for (const [x, z, h, k] of [[-7.4, -9, 2.7, 1], [0.6, -9, 2.2, 2]]) cactus(s, [x, -0.4, z], h, k);
    return print(s, [-0.52, 0.5, 0.34]);
  },
  /** A walk among the cacti. */
  async 'carcara-passeio'() {
    const s = stage([0.3, 0.9, 4.7], [0.05, 0.86, 0], { fov: 31, sky: [0.92, 0.5], sun: [-4, 5, 5], ambient: 0.7 });
    ground(s, SNOW, { flat: 5, rise: 0.4 });
    bird(s, [-0.15, 0, 0], 1.15, 1.15, { stride: 0.5, back: -0.25 });
    for (const [x, z, h, k] of [[-1.5, -2.6, 2.1, 1], [2.1, -5, 2.3, 2], [-1.2, -10, 2.4, 4]]) cactus(s, [x, 0, z], h, k);
    rock(s, [1.12, 0.02, -0.1], [0.2, 0.13, 0.16], 3); rock(s, [-1.0, 0.02, 0.6], [0.15, 0.09, 0.12], 5);
    // A small lizard, in a hurry, leaning so that its back shows.
    const skin = plain(0x33383f, { flatShading: false }), at: At = [0.45, 0.1, 1.0], flee = (g: THREE.BufferGeometry) => s.put(g.scale(1.25, 1.25, 1.25).rotateX(0.75), skin, at);
    flee(strand([[0.17, 0, -0.03], [0.09, 0, 0.02], [-0.02, 0, 0.01], [-0.12, 0, -0.04], [-0.24, 0, 0.03], [-0.36, 0, -0.04]], [0.018, 0.026, 0.028, 0.017, 0.009, 0], 10, 30));
    flee(new THREE.SphereGeometry(1, 16, 12).scale(0.042, 0.018, 0.025).rotateY(0.25).translate(0.2, 0, -0.035));
    for (const [x, z, k] of [[0.1, 1, 1], [0.08, -1, 1], [-0.06, 1, -1], [-0.04, -1, -1]]) flee(strand([[x, 0, z * 0.015], [x + k * 0.03, 0, z * 0.06], [x + k * 0.07, 0, z * 0.075]], [0.011, 0.009, 0.005], 6, 6));
    return print(s, [0.45, 0.6, 0.22]);
  },
  /** The call, with the head thrown back. */
  async 'carcara-grito'() {
    const s = stage([0.5, 1.1, 4.0], [0.05, 1.2, 0], { fov: 27, sky: [0.85, 0.3], sun: [-4, 5, 5], ambient: 0.7 });
    // An old fence post.
    s.put(new THREE.CylinderGeometry(0.13, 0.17, 1.6, 9), plain(0x74706a), [0, -0.2, 0]);
    for (const y of [0.42, 0.05]) s.put(strand([[-4, y + 0.05, -0.1], [-1.5, y - 0.02, 0], [0, y, 0.14], [1.5, y - 0.02, 0], [4, y + 0.05, -0.1]], [0.014, 0.014], 6, 30), DARK);
    for (const [x, z, h, k] of [[-2.4, -7, 2.1, 1], [2.3, -6, 1.9, 2]]) cactus(s, [x, -0.7, z], h, k);
    bird(s, [0, 0.62, 0], 1.05, 1.2, { back: 1.75, beak: 0.55 });
    return print(s, [0.1, 0.35, 0.5]);
  },
  /** Over the cracked earth, under a sun that takes half the sky. */
  async 'carcara-sertao'() {
    const s = stage([0, 1.7, 8.4], [0, 2.35, 0], { fov: 36, sky: [0.62, 0.3], sun: [-3, 6, 4], ambient: 0.7 });
    cracked(s);
    for (const [x, z, h, k] of [[-2.7, -2, 2.6, 1], [3.5, -5, 3.0, 2], [-3.0, -11, 3.4, 3], [1.8, -14, 3.6, 6]]) palm(s, [x, -0.05, z], h, k);
    cactus(s, [2.1, -0.05, 0.8], 1.3, 8);
    bird(s, [0.12, 1.85, 0.6], 2.05, 0.15, { open: 1, lift: 0.3, back: -0.8, side: -0.8, beak: 0.3 }, [-0.85, 0.1]);
    return print(s, [0, 0.25, 0.55]);
  },
  /** The hero and the bird, face to face. */
  async 'carcara-fim'() {
    const s = stage([0.1, 1.35, 5.0], [0.12, 1.08, 0], { fov: 31, sky: [0.8, 0.28], sun: [-3, 5, 6] });
    s.put(new THREE.BoxGeometry(9, 0.5, 4), STONE, [0, -0.25, -0.4]);
    skyline(s, -20, -14, 14, 4, 7.5, 29, -6, 0.3);
    await hero(s, 'carcara', [-0.48, 0, 0], { turn: 0.55, head: [0, -0.35, 0] });
    s.put(new THREE.BoxGeometry(0.62, 0.95, 0.62), WALL, [0.72, 0.47, 0.15]);
    s.put(new THREE.BoxGeometry(0.74, 0.1, 0.74), PALE, [0.72, 0.98, 0.15]);
    bird(s, [0.76, 1.03, 0.15], 0.85, -1.0, { back: 0.12 });
    return print(s, [0.3, 0.5, 0.36]);
  },
};
