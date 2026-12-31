// The island side of the pictures of the books: the heroes, the ships, the towers of Porto Áureo and the plants of the backlands, printed from wood.
import * as THREE from 'three';
import { createShipMaterial, dressShip, type ShipName } from '../combat/ships.ts';
import type { Input, World } from '../contracts.ts';
import { CARCARA as SUIT, ESTRONDO, loadArmour } from '../hero/blender-armour.ts';
import { createHero } from '../hero/hero.ts';
import { SHIN } from '../hero/model.ts';
import { createStorm } from '../hero/storm.ts';
import { dice, strand } from '../missions/bodies/sculpt.ts';
import type { Picture } from './engraving.ts';
import { DARK, done, plain, type At, type Stage } from './studio.ts';
import type { Cut } from './woodcut.ts';

const world: World = { spawn: new THREE.Vector3(), groundHeight: () => 0, collide: () => null, raycast: () => null, update() {} };
const still: Input = { strafe: 0, forward: 0, up: false, down: false, boost: false, fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false };
/** Printed from wood: see woodcut.ts. Under a day or a night sky, with its sun or moon there. */
/** For a sky without sun or moon. */
export const NOWHERE: Cut['sun'] = [9, 9, 0.1];
export const print = (s: Stage, sun: Cut['sun'], night = false, rays?: number): Picture => ({ ...done(s), shine: 0.25, cut: { sun, night, rays } });

export interface Stance { turn?: number; act?: 'stand' | 'hover' | 'fly'; /** Without the armour. */ bare?: boolean; size?: number; head?: At; tilt?: At }
/** A hero of the game, facing the camera on +Z when turn is 0. */
export async function hero(s: Stage, who: 'carcara' | 'estrondo', at: At, { turn = 0, act = 'stand', bare = false, size = 1, head, tilt = [0, 0, 0] }: Stance = {}) {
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
export async function ship(s: Stage, name: ShipName, at: At, size: number, turn = 0, lean = 0) {
  const hull = new THREE.Mesh(new THREE.BufferGeometry()), lamps = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xff2a1a }));
  await dressShip(name, createShipMaterial(), hull, lamps);
  const both = new THREE.Group();
  both.add(hull, lamps);
  both.position.set(...at);
  both.rotation.set(0.15, turn, lean, 'YXZ');
  both.scale.setScalar(size);
  s.scene.add(both);
}

export const PANE = new THREE.MeshBasicMaterial({ color: 0x0b0d14 }), LIT = new THREE.MeshBasicMaterial({ color: 0xffb52e }), WALL = plain(0xaeb3bb), PALE = plain(0xd4d6da);
/** A tower of Porto Áureo: windows in rows, some of them lit, and steps at the top. */
export function tower(s: Stage, [x, y, z]: At, w: number, h: number, seed: number, { d = w, lit = 0.15, pane = 0.55, turn = 0 } = {}) {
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
export function skyline(s: Stage, z: number, from: number, to: number, low: number, high: number, seed: number, y = 0, lit = 0.15) {
  const roll = dice(seed);
  for (let x = from, i = 0; x < to; i++) { const w = roll(3, 5.5); tower(s, [x + w / 2, y, z + roll(-1.5, 1.5)], w, roll(low, high), seed * 7 + i, { lit }); x += w + roll(0.3, 1.2); }
}
/** A mandacaru: a ribbed column with arms that turn up. */
export function cactus({ put }: Stage, [x, y, z]: At, h: number, seed = 1) {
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
export function palm({ put }: Stage, [x, y, z]: At, h: number, seed = 1) {
  const roll = dice(seed), lean = roll(-0.04, 0.04) * h;
  put(strand([[0, 0, 0], [lean * 0.4, h * 0.5, 0], [lean, h, 0]], [h * 0.026, h * 0.018, h * 0.02], 9, 14), DARK, [x, y, z]);
  // The crown is seen against the sky, so its blades open like a fan towards who looks.
  for (let i = 0; i < 17; i++) {
    const a = -0.75 + (i / 16) * (Math.PI + 1.5) + roll(-0.05, 0.05), far = h * roll(0.17, 0.21), dx = Math.cos(a), dy = Math.sin(a);
    put(strand([[0, 0, 0], [dx * far * 0.55, dy * far * 0.6, 0], [dx * far, dy * far - h * 0.03, h * roll(-0.02, 0.02)]], [h * 0.006, h * 0.019, 0], 6, 8), DARK, [x + lean, y + h, z]);
  }
}
