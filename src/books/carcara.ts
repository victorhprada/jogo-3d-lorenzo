// The pictures of the book of the Carcará: the hero over Porto Áureo, and the real bird in the dry backlands of Brazil.
import * as THREE from 'three';
import { createShipMaterial, dressShip, type ShipName } from '../combat/ships.ts';
import type { Input, World } from '../contracts.ts';
import { CARCARA as SUIT, ESTRONDO, loadArmour } from '../hero/blender-armour.ts';
import { createHero } from '../hero/hero.ts';
import { SHIN } from '../hero/model.ts';
import { createStorm } from '../hero/storm.ts';
import { dice, strand } from '../missions/bodies/sculpt.ts';
import { createBird, type Pose } from './bird.ts';
import type { Picture } from './engraving.ts';
import type { Cut } from './woodcut.ts';
import { DARK, done, ground, plain, rock, SNOW, stage, STONE, type At, type Stage } from './studio.ts';

const world: World = { spawn: new THREE.Vector3(), groundHeight: () => 0, collide: () => null, raycast: () => null, update() {} };
const still: Input = { strafe: 0, forward: 0, up: false, down: false, boost: false, fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false };
/** Printed from wood: see woodcut.ts. Under a day or a night sky, with its sun or moon there. */
const print = (s: Stage, sun: Cut['sun'], night = false, rays?: number): Picture => ({ ...done(s), shine: 0.25, cut: { sun, night, rays } });

interface Stance { turn?: number; act?: 'stand' | 'hover' | 'fly'; /** Without the armour. */ bare?: boolean; size?: number; head?: At; tilt?: At }
/** A hero of the game, facing the camera on +Z when turn is 0. */
async function hero(s: Stage, who: 'carcara' | 'estrondo', at: At, { turn = 0, act = 'stand', bare = false, size = 1, head, tilt = [0, 0, 0] }: Stance = {}) {
  const storm = who === 'estrondo', own = new THREE.Scene(), made = (storm ? createStorm : createHero)(own, undefined, await loadArmour(storm ? ESTRONDO : SUIT)), aim = new THREE.Vector3(0, act === 'fly' ? 0.12 : 0, -1).normalize();
  if (act !== 'stand') { made.state = act === 'fly' ? 'flight' : 'hover'; made.position.y = 60; }
  const run = (seconds: number, input = still) => { for (let i = 0; i < seconds * 60; i++) made.update(1 / 60, input, aim, world); };
  run(2, act === 'fly' ? { ...still, forward: 1, boost: true } : still);
  if (bare) { run(1 / 60, { ...still, toggleSuit: true }); run(3); }
  // Arms and legs apart, as on the sheet he was modelled from (imagens/soldado-frente.png).
  if (act !== 'fly' && !bare) {
    for (const shoulder of made.outfit.shoulders) shoulder.rotation.z += 0.17;
    for (const lower of made.outfit.chest.parent!.children) for (const hip of lower.children) if (Math.abs(hip.position.y + 0.04) < 0.001 && hip.position.x > 0.1) { hip.rotation.z += 0.1; hip.traverse((part) => { if (Math.abs(part.position.y + SHIN) < 0.001) part.rotation.z -= 0.1; }); }
  }
  if (head) made.outfit.chest.children.find((part) => Math.abs(part.position.y - 0.45) < 0.01 && !part.position.x)?.rotation.set(...head);
  const holder = new THREE.Group();
  holder.add(made.object); // only the body: smoke and trails stay in the scene of its own
  made.object.position.set(0, 0, 0);
  holder.position.set(...at);
  holder.rotation.set(tilt[0], Math.PI + turn + tilt[1], tilt[2], 'YXZ');
  holder.scale.setScalar(size);
  s.scene.add(holder);
  return made;
}
async function ship(s: Stage, name: ShipName, at: At, size: number, turn = 0, lean = 0) {
  const hull = new THREE.Mesh(new THREE.BufferGeometry()), lamps = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xff2a1a }));
  await dressShip(name, createShipMaterial(), hull, lamps);
  const both = new THREE.Group();
  both.add(hull, lamps);
  both.position.set(...at);
  both.rotation.set(0.15, turn, lean, 'YXZ');
  both.scale.setScalar(size);
  s.scene.add(both);
}
function bird(s: Stage, at: At, size: number, turn: number, pose: Pose = {}, tilt: [number, number] = [0, 0]) {
  const made = createBird(pose);
  made.position.set(...at);
  made.rotation.set(tilt[0], turn, tilt[1], 'YXZ');
  made.scale.setScalar(size);
  s.scene.add(made);
  return made;
}

const PANE = new THREE.MeshBasicMaterial({ color: 0x0b0d14 }), LIT = new THREE.MeshBasicMaterial({ color: 0xffb52e }), WALL = plain(0xaeb3bb), PALE = plain(0xd4d6da);
/** A tower of Porto Áureo: windows in rows, some of them lit, and steps at the top. */
function tower(s: Stage, [x, y, z]: At, w: number, h: number, seed: number, { d = w, lit = 0.15, pane = 0.55, turn = 0 } = {}) {
  const roll = dice(seed), block = new THREE.Group(), wall = seed % 2 ? WALL : PALE, windows: [THREE.Matrix4[], THREE.Matrix4[]] = [[], []], place = new THREE.Object3D();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, up: number) => { const mesh = new THREE.Mesh(g, m); mesh.position.y = up; mesh.castShadow = mesh.receiveShadow = true; block.add(mesh); };
  add(new THREE.BoxGeometry(w, h, d), wall, h / 2);
  add(new THREE.BoxGeometry(w * 1.06, pane * 0.4, d * 1.06), wall, h);
  if (seed % 3) add(new THREE.BoxGeometry(w * 0.62, h * 0.12, d * 0.62), wall, h * 1.06);
  if (seed % 3 === 1) add(new THREE.ConeGeometry(w * 0.08, h * 0.22, 6), DARK, h * 1.22);
  if (seed % 3 === 0) { add(new THREE.CylinderGeometry(w * 0.16, w * 0.16, w * 0.3, 12), DARK, h + w * 0.25); add(new THREE.ConeGeometry(w * 0.2, w * 0.16, 12), DARK, h + w * 0.48); }
  for (const [wide, deep, side] of [[w, d, 0], [d, w, Math.PI / 2], [d, w, -Math.PI / 2]] as const) {
    const n = Math.max(2, Math.floor(wide / (pane * 1.7))), rows = Math.floor(h / (pane * 2.1));
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n - 0.5) * wide, up = (j + 0.6) * (h / rows);
      place.position.set(a, up, deep / 2 + 0.02).applyAxisAngle(new THREE.Vector3(0, 1, 0), side);
      place.rotation.y = side;
      place.updateMatrix();
      windows[roll() < lit ? 1 : 0].push(place.matrix.clone());
    }
  }
  windows.forEach((list, i) => { const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(pane, pane * 1.35), i ? LIT : PANE, list.length); list.forEach((m, k) => mesh.setMatrixAt(k, m)); block.add(mesh); });
  block.position.set(x, y, z);
  block.rotation.y = turn;
  s.scene.add(block);
}
/** Towers side by side, from a to b, growing or shrinking by chance. */
function skyline(s: Stage, z: number, from: number, to: number, low: number, high: number, seed: number, y = 0, lit = 0.15) {
  const roll = dice(seed);
  for (let x = from, i = 0; x < to; i++) { const w = roll(3, 5.5); tower(s, [x + w / 2, y, z + roll(-1.5, 1.5)], w, roll(low, high), seed * 7 + i, { lit }); x += w + roll(0.3, 1.2); }
}
/** A mandacaru: a ribbed column with arms that turn up. */
function cactus({ put }: Stage, [x, y, z]: At, h: number, seed = 1) {
  const roll = dice(seed), skin = plain(0x565d66, { flatShading: false });
  const column = (line: At[], r: number) => {
    const g = strand(line, [r * 0.85, r, r, r * 0.8, r * 0.3], 24, 26), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count - 2; i++) { const k = (i % 24) % 3 ? 0 : r * 0.34; p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k); }
    g.computeVertexNormals();
    put(g, skin, [x, y, z]);
  };
  column([[0, -0.1, 0], [0.02 * h, h * 0.35, 0], [0, h * 0.7, 0], [0.01 * h, h, 0]], h * 0.055);
  for (const [s, from] of [[1, 0.34], [-1, 0.46], [1, 0.6], [-1, 0.24]] as const) { const out = h * roll(0.15, 0.23), up = h * roll(0.22, 0.4); column([[0, h * from, 0], [s * out * 0.7, h * (from + 0.01), h * roll(-0.04, 0.05)], [s * out, h * from + up * 0.4, 0], [s * out * 0.98, h * from + up, 0]], h * 0.042); }
}
/** A carnaúba: a thin trunk with a round crown of fans. */
function palm({ put }: Stage, [x, y, z]: At, h: number, seed = 1) {
  const roll = dice(seed), lean = roll(-0.04, 0.04) * h;
  put(strand([[0, 0, 0], [lean * 0.4, h * 0.5, 0], [lean, h, 0]], [h * 0.026, h * 0.018, h * 0.02], 9, 14), DARK, [x, y, z]);
  // The crown is seen against the sky, so its blades open like a fan towards who looks.
  for (let i = 0; i < 17; i++) {
    const a = -0.75 + (i / 16) * (Math.PI + 1.5) + roll(-0.05, 0.05), far = h * roll(0.17, 0.21), dx = Math.cos(a), dy = Math.sin(a);
    put(strand([[0, 0, 0], [dx * far * 0.55, dy * far * 0.6, 0], [dx * far, dy * far - h * 0.03, h * roll(-0.02, 0.02)]], [h * 0.006, h * 0.019, 0], 6, 8), DARK, [x + lean, y + h, z]);
  }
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
