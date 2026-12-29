// Extras and things for the pictures of the books: people in cloaks, beasts, a wasp, clouds, lightning, tools and treasures. Everything faces +Z.
import * as THREE from 'three';
import { ball, dice, limb, melt, skinOver, strand } from '../missions/bodies/sculpt.ts';
import { DARK, IRON, plain, SNOW, STONE, WOOD, type At, type Stage } from './studio.ts';

const smooth = { flatShading: false };
export const GOLD = plain(0xffd028, smooth), RED = plain(0xc3202c, smooth), GREEN = plain(0x2f9a4a, smooth), SKIN = plain(0xe6d9cc, smooth), WHITE = plain(0xf4f2ee, smooth), GREY = plain(0x8a929e, smooth), COAT = plain(0x5b6472, smooth);
export const flat = (color: number, power = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
export const BLACK = flat(0x08090d);

export interface Spot { turn?: number; tilt?: number; lean?: number; size?: number }
/** Hair of the colour of fire. */
export const GINGER = new THREE.MeshStandardMaterial({ color: 0xe0601c, emissive: 0xe0601c, emissiveIntensity: 0.18, roughness: 1 });
/** A group standing in the scene, to be filled piece by piece. */
export function thing(s: Stage, at: At, { turn = 0, tilt = 0, lean = 0, size = 1 }: Spot = {}) {
  const group = new THREE.Group();
  group.position.set(...at);
  group.rotation.set(tilt, turn, lean, 'YXZ');
  group.scale.setScalar(size);
  s.scene.add(group);
  const add = (g: THREE.BufferGeometry, m: THREE.Material, [x, y, z]: At = [0, 0, 0], [a, b, c]: At = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.rotation.set(a, b, c);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  return { group, add };
}
const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z), orb = (r: number) => new THREE.SphereGeometry(r, 24, 18), rod = (a: number, b: number, h: number, n = 16) => new THREE.CylinderGeometry(a, b, h, n);

interface Folk extends Spot { cloth?: THREE.Material; beard?: THREE.Material; hair?: THREE.Material; hat?: 'helmet' | 'mitre' | 'crown' | 'veil' | 'hood'; /** Where each hand goes, from the feet. */ hands?: At[]; eyes?: boolean }
/** Somebody in a long cloak, about 1.7 m tall. */
export function folk(s: Stage, at: At, { cloth = COAT, beard, hair, hat, hands = [], eyes = true, ...spot }: Folk = {}) {
  const made = thing(s, at, spot), { add } = made;
  const cloak = new THREE.LatheGeometry([[0.44, 0], [0.4, 0.3], [0.33, 0.75], [0.29, 1.1], [0.23, 1.32], [0.09, 1.42]].map(([r, y]) => new THREE.Vector2(r, y)), 64), p = cloak.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + Math.sin(Math.atan2(z, x) * 9 + y) * 0.07 * Math.max(0, 1 - y / 1.4); p.setXYZ(i, x * k, y, z * k * 0.8); }
  cloak.computeVertexNormals();
  add(cloak, cloth);
  add(orb(0.17).scale(0.92, 1.12, 0.95), SKIN, [0, 1.56, 0.02]);
  add(orb(0.03), SKIN, [0, 1.54, 0.19]);
  if (eyes) for (const x of [-0.06, 0.06]) add(orb(0.018), BLACK, [x, 1.6, 0.165]);
  if (beard) { // locks that fan out from the chin, and a moustache
    for (let i = 0; i < 9; i++) { const k = i / 4 - 1, x = k * 0.135, low = 1.12 + k * k * 0.16; add(strand([[x, 1.5 + k * k * 0.05, 0.13 - k * k * 0.08], [x * 1.2, 1.36, 0.2 - k * k * 0.09], [x * 0.75, low, 0.2 - k * k * 0.05]], [0.035, 0.052, 0.006], 9, 12), beard); }
    for (const x of [-1, 1]) add(strand([[0, 1.5, 0.19], [x * 0.07, 1.495, 0.2], [x * 0.14, 1.44, 0.15]], [0.026, 0.03, 0.006], 9, 10), beard);
  }
  if (hair) add(new THREE.SphereGeometry(0.19, 20, 14, 0, Math.PI * 2, 0, 1.75).scale(1, 1.12, 1), hair, [0, 1.58, -0.035], [-0.35, 0, 0]);
  if (hat === 'helmet') { add(new THREE.SphereGeometry(0.195, 20, 14, 0, Math.PI * 2, 0, 1.5).scale(1, 1.15, 1), IRON, [0, 1.6, 0.01]); add(new THREE.TorusGeometry(0.195, 0.022, 8, 26).rotateX(Math.PI / 2), DARK, [0, 1.62, 0.01]); }
  if (hat === 'mitre') { const leaf = new THREE.Shape([[-0.17, 0], [0.17, 0], [0.22, 0.2], [0, 0.46], [-0.22, 0.2]].map(([a, b]) => new THREE.Vector2(a, b))); for (const z of [-0.09, 0.07]) add(new THREE.ExtrudeGeometry(leaf, { depth: 0.03, bevelEnabled: false }), WHITE, [0, 1.68, z]); add(box(0.04, 0.3, 0.02), RED, [0, 1.87, 0.11]); add(box(0.18, 0.04, 0.02), RED, [0, 1.9, 0.11]); add(new THREE.TorusGeometry(0.17, 0.025, 8, 26).rotateX(Math.PI / 2), GOLD, [0, 1.69, 0]); }
  if (hat === 'crown') { add(rod(0.18, 0.16, 0.09, 24), GOLD, [0, 1.75, 0]); for (let i = 0; i < 7; i++) add(new THREE.ConeGeometry(0.035, 0.12, 6), GOLD, [Math.cos(i / 7 * 6.283) * 0.16, 1.85, Math.sin(i / 7 * 6.283) * 0.16]); }
  if (hat === 'hood') add(new THREE.SphereGeometry(0.23, 22, 16, Math.PI * 0.78, Math.PI * 1.44).scale(1, 1.15, 1), cloth, [0, 1.56, -0.02]);
  if (hat === 'veil') { const veil = new THREE.CylinderGeometry(0.2, 0.36, 0.95, 40, 8, true, 0.75, Math.PI * 2 - 1.5); add(veil, WHITE, [0, 1.25, -0.02]); add(new THREE.SphereGeometry(0.205, 22, 12, 0, Math.PI * 2, 0, 1.45), WHITE, [0, 1.71, -0.02]); for (let i = 0; i < 9; i++) add(orb(0.035), i % 2 ? RED : GOLD, [Math.sin(i / 9 * 6.283) * 0.2, 1.76, Math.cos(i / 9 * 6.283) * 0.2]); }
  for (const [x, y, z] of hands) {
    const from = new THREE.Vector3(Math.sign(x || 1) * 0.24, 1.2, 0.02), to = new THREE.Vector3(x, y, z), elbow = from.clone().lerp(to, 0.55).add(new THREE.Vector3(Math.sign(x || 1) * 0.06, -0.08, 0));
    add(strand([from.toArray() as At, elbow.toArray() as At, to.toArray() as At], [0.095, 0.085, 0.075], 12, 14), cloth);
    add(orb(0.055), SKIN, [x, y, z]);
  }
  return made;
}

interface Beast extends Spot { /** Pairs of legs. */ pairs?: number; leg?: number; fat?: number; neck?: [up: number, ahead: number]; head?: number; horns?: 'goat' | 'ox'; mane?: THREE.Material; tail?: number; gait?: number; skin?: THREE.Material }
/** Something on hooves, one metre from chest to rump: a goat, an ox, a horse, with as many legs as asked. */
export function beast(s: Stage, at: At, { pairs = 2, leg = 0.62, fat = 0.2, neck = [0.42, 0.26], head = 0.26, horns, mane, tail = 0.5, gait = 0, skin = GREY, ...spot }: Beast = {}) {
  const made = thing(s, at, spot), { add } = made, y = leg + fat * 0.75, nape: At = [0, y + neck[0], 0.42 + neck[1]], nose: At = [0, nape[1] - head * 0.45, nape[2] + head];
  const parts = [limb([0, y, -0.38], [0, y + 0.02, 0.36], fat * 1.02, fat), limb([0, y + fat * 0.2, 0.36], nape, fat * 0.78, fat * 0.4), limb(nape, nose, fat * 0.46, fat * 0.27), ball([0, y - fat * 0.1, -0.02], [fat * 1.05, fat * 1.05, 0.4])];
  for (let i = 0; i < pairs; i++) for (const side of [-1, 1]) {
    const z = pairs < 3 ? (i ? 0.36 : -0.4) : -0.44 + (i / (pairs - 1)) * 0.84, swing = Math.sin(gait + i * 2.1 + (side > 0 ? Math.PI * 0.8 : 0)) * (gait ? 0.75 : 0), bend = gait ? Math.max(0, Math.cos(gait + i * 2.1 + (side > 0 ? Math.PI * 0.8 : 0))) * 0.8 : 0;
    const knee: At = [side * fat * 0.62, y - leg * 0.55 * Math.cos(swing), z + leg * 0.55 * Math.sin(swing)], foot: At = [side * fat * 0.62, knee[1] - leg * 0.55 * Math.cos(swing - bend), knee[2] + leg * 0.55 * Math.sin(swing - bend)];
    parts.push(limb([side * fat * 0.55, y - fat * 0.2, z], knee, fat * 0.42, fat * 0.22), limb(knee, foot, fat * 0.2, fat * 0.17));
    add(rod(fat * 0.2, fat * 0.27, fat * 0.3, 10), DARK, foot);
  }
  add(skinOver(melt(0.06, ...parts), [-0.4, -0.15, -0.95], [0.4, nape[1] + 0.25, nose[2] + 0.25], 0.028), skin);
  for (const side of [-1, 1]) {
    add(orb(0.024), BLACK, [side * fat * 0.38, nape[1] - 0.01, nape[2] + head * 0.3]);
    add(new THREE.ConeGeometry(0.035, 0.15, 8), skin, [side * fat * 0.42, nape[1] + fat * 0.42, nape[2] - 0.03], [0, 0, side * (horns ? -1.3 : -0.25)]);
    if (horns === 'goat') add(strand([[side * 0.05, nape[1] + 0.06, nape[2]], [side * 0.08, nape[1] + 0.3, nape[2] - 0.08], [side * 0.13, nape[1] + 0.34, nape[2] - 0.3], [side * 0.2, nape[1] + 0.18, nape[2] - 0.4]], [0.045, 0.036, 0.024, 0.004], 10, 20), WOOD);
    if (horns === 'ox') add(strand([[side * 0.07, nape[1] + 0.05, nape[2]], [side * 0.26, nape[1] + 0.08, nape[2]], [side * 0.34, nape[1] + 0.27, nape[2] + 0.05]], [0.045, 0.036, 0.004], 10, 16), WHITE);
  }
  if (horns === 'goat') add(new THREE.ConeGeometry(0.05, 0.22, 8).rotateX(Math.PI), WHITE, [0, nose[1] - 0.14, nose[2] - 0.04]);
  if (mane) for (let i = 0; i < 12; i++) { const k = i / 11, my = y + fat * 0.8 + (nape[1] + fat * 0.45 - y - fat * 0.8) * k, mz = 0.3 + (nape[2] - 0.34) * k; add(strand([[0, my, mz], [0.05, my + 0.02, mz - 0.13], [0.03, my - 0.12, mz - 0.25 - (gait ? 0.12 : 0)]], [0.035, 0.035, 0.003], 7, 10), mane); }
  add(strand([[0, y + fat * 0.6, -0.5], [0, y + fat * 0.7, -0.62], [0, y - tail * 0.35, -0.7 - (gait ? 0.3 : 0)], [0, y - tail, -0.68 - (gait ? 0.5 : 0)]], mane ? [0.04, 0.07, 0.08, 0.01] : [0.03, 0.025, 0.02, 0.035], 9, 18), mane ?? skin);
  return made;
}

/** A fish, one metre long, swimming to +Z. */
export function salmon(s: Stage, at: At, spot: Spot & { skin?: THREE.Material } = {}) {
  const made = thing(s, at, spot), { add } = made, skin = spot.skin ?? plain(0xb9c1cc, smooth);
  add(strand([[0, 0.05, -0.42], [0, 0, -0.2], [0, 0, 0.12], [0, 0.02, 0.42], [0, 0.02, 0.5]], [0.04, 0.1, 0.13, 0.085, 0.02], 22, 40).scale(0.72, 1.12, 1), skin);
  const fin = (points: [number, number][]) => new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.012, bevelEnabled: false }).rotateY(-Math.PI / 2);
  add(fin([[-0.38, 0.05], [-0.62, 0.25], [-0.55, 0.05], [-0.62, -0.15]]), RED);
  add(fin([[0.08, 0.12], [-0.02, 0.27], [-0.16, 0.24], [-0.12, 0.1]]), RED);
  add(fin([[-0.12, -0.08], [-0.22, -0.2], [-0.26, -0.07]]), RED);
  for (const side of [-1, 1]) { add(orb(0.026), WHITE, [side * 0.055, 0.06, 0.38]); add(orb(0.016), BLACK, [side * 0.072, 0.06, 0.385]); }
  return made;
}
/** A real paper wasp, one metre long: a waist as thin as a thread. */
export function wasp(s: Stage, at: At, { open = 0.5, ...spot }: Spot & { open?: number } = {}) {
  const made = thing(s, at, spot), { add } = made, yellow = plain(0xf0a800, smooth), shell = plain(0x3a2a1c, smooth), pane = plain(0xd9a860, { ...smooth, transparent: false });
  add(orb(0.13).scale(1.1, 1, 0.75), yellow, [0, 0.42, 0.42]);
  for (const side of [-1, 1]) {
    add(orb(0.062).scale(0.65, 1.25, 0.9), BLACK, [side * 0.105, 0.44, 0.45]);
    add(strand([[side * 0.04, 0.5, 0.5], [side * 0.12, 0.66, 0.6], [side * 0.2, 0.62, 0.8]], [0.015, 0.013, 0.018], 7, 16), shell);
    for (const [z, dz] of [[0.3, 0.22], [0.2, 0.02], [0.1, -0.28]]) add(strand([[side * 0.08, 0.34, z], [side * 0.3, 0.42, z + dz * 0.6], [side * 0.4, 0.14, z + dz], [side * 0.46, 0, z + dz * 1.25]], [0.024, 0.022, 0.016, 0.01], 7, 18), yellow);
    const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(0.16, 0.04, 0.24, 0.5, 0.1, 0.78); wing.bezierCurveTo(-0.02, 0.82, -0.08, 0.4, 0, 0);
    for (const [k, turn] of [[1, 0], [0.7, 0.35]]) add(new THREE.ExtrudeGeometry(wing, { depth: 0.008, bevelEnabled: false }).scale(side * k, k, 1).rotateX(-Math.PI / 2), pane, [side * 0.07, 0.53 - turn * 0.06, 0.2], [0.25, -side * (open + turn), 0]);
    add(new THREE.ConeGeometry(0.025, 0.09, 6).rotateX(Math.PI), shell, [side * 0.04, 0.32, 0.5]);
  }
  add(orb(0.155).scale(0.9, 1, 1.25), shell, [0, 0.42, 0.2]);
  for (const x of [-0.07, 0.07]) add(orb(0.04).scale(0.7, 0.6, 2), yellow, [x, 0.55, 0.22]);
  add(rod(0.018, 0.018, 0.12, 8).rotateX(Math.PI / 2), shell, [0, 0.4, -0.02]);
  for (let i = 0; i < 7; i++) { const k = i / 6; add(orb([0.07, 0.125, 0.15, 0.15, 0.13, 0.1, 0.06][i]).scale(1, 1, 0.62), i % 2 ? yellow : shell, [0, 0.39 - k * k * 0.12, -0.1 - k * 0.42]); }
  add(new THREE.ConeGeometry(0.016, 0.12, 8).rotateX(-Math.PI / 2), BLACK, [0, 0.25, -0.62]);
  return made;
}

/** A zigzag in the sky, always turned to +Z. */
export function lightning(s: Stage, from: At, to: At, wide: number, seed = 1, color = 0x8a3cff) {
  const roll = dice(seed), n = 8, a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), side = new THREE.Vector3(b.y - a.y, a.x - b.x, 0).normalize(), left: THREE.Vector2[] = [], right: THREE.Vector2[] = [], far = a.distanceTo(b);
  const spots = Array.from({ length: n + 1 }, (_, i) => a.clone().lerp(b, i / n).addScaledVector(side, i % n ? (i % 2 ? 1 : -1) * roll(0.03, 0.09) * far : 0));
  spots.forEach((p, i) => { const w = wide * (1 - i / n) ** 0.7; left.push(new THREE.Vector2(p.x + side.x * w, p.y + side.y * w)); right.unshift(new THREE.Vector2(p.x - side.x * w, p.y - side.y * w)); });
  const g = new THREE.ShapeGeometry(new THREE.Shape([...left, ...right])), mesh = new THREE.Mesh(g, flat(color, 1.4));
  mesh.position.z = from[2];
  s.scene.add(mesh);
  for (const i of [3, 5]) if (wide > 0.05) { const p = spots[i]; lightning(s, [p.x, p.y, from[2]], [p.x + (i % 4 === 3 ? 1 : -1) * far * 0.22, p.y - far * 0.2, from[2]], wide * 0.45, seed + i, color); }
}
/** Round heaps of cloud. */
export function cloud(s: Stage, [x, y, z]: At, size: number, seed = 1, material: THREE.Material = SNOW) {
  const roll = dice(seed), { add } = thing(s, [x, y, z], { size });
  for (let i = 0; i < 13; i++) { const a = (i / 12) * 2 - 1, r = 0.24 + 0.2 * (1 - a * a) + roll(-0.05, 0.07); add(orb(r), material, [a * 1.15, r * 0.55 + roll(0, 0.22) * (1 - a * a), roll(-0.25, 0.25)]); }
}

/** The hammer of the myths, head down on its base; short of handle. */
export function mjolnir(s: Stage, at: At, spot: Spot = {}) {
  const made = thing(s, at, spot), { add } = made, head = new THREE.Shape([[-0.5, 0.05], [-0.42, 0], [0.42, 0], [0.5, 0.05], [0.5, 0.33], [0.36, 0.42], [-0.36, 0.42], [-0.5, 0.33]].map(([a, b]) => new THREE.Vector2(a, b)));
  add(new THREE.ExtrudeGeometry(head, { depth: 0.34, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 }), IRON, [0, 0, -0.17]);
  for (const x of [-0.3, 0.3]) add(box(0.05, 0.45, 0.42), GOLD, [x, 0.2, 0]);
  add(new THREE.TorusGeometry(0.1, 0.022, 8, 24), GOLD, [0, 0.2, 0.2]);
  add(rod(0.055, 0.06, 0.42), WOOD, [0, 0.6, 0]);
  add(new THREE.TorusGeometry(0.07, 0.022, 8, 20), IRON, [0, 0.86, 0]);
  return made;
}
/** Gjallarhorn, the trumpet that warns Asgard. */
export function trumpet(s: Stage, at: At, spot: Spot = {}) {
  const made = thing(s, at, spot), { add } = made, line: At[] = [[-0.75, 0.32, 0], [-0.5, 0.02, 0], [-0.05, -0.1, 0], [0.42, 0.08, 0], [0.72, 0.5, 0]];
  add(strand(line, [0.035, 0.055, 0.09, 0.14, 0.24], 28, 40), GOLD);
  const curve = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p)));
  for (const [k, r] of [[0.25, 0.062], [0.5, 0.1], [0.75, 0.16]]) { const ring = add(new THREE.TorusGeometry(r, 0.022, 8, 28), IRON, curve.getPoint(k).toArray()); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangent(k)); }
  const mouth = add(new THREE.CircleGeometry(0.2, 32), BLACK, curve.getPoint(1).toArray()); mouth.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangent(1)); mouth.position.addScaledVector(curve.getTangent(1), 0.012);
  return made;
}
export function apple(s: Stage, at: At, size: number, skin: THREE.Material = GOLD) {
  const { add } = thing(s, at, { size }), g = orb(0.5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) * 0.92 - Math.exp(-r * r * 40) * 0.16 * Math.sign(p.getY(i))); }
  g.computeVertexNormals();
  add(g, skin, [0, 0.42, 0]);
  add(strand([[0, 0.7, 0], [0.03, 0.9, 0], [0.09, 1.02, 0]], [0.03, 0.025, 0.035], 7, 10), DARK);
  add(orb(0.13).scale(1.5, 0.25, 0.7), GREEN, [0.2, 0.96, 0], [0, 0, 0.35]);
}
/** A walnut, about one metre wide. */
export function nut(s: Stage, at: At, spot: Spot = {}) {
  const made = thing(s, at, spot), g = new THREE.SphereGeometry(0.5, 60, 44), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (Math.sin(x * 17 + Math.sin(y * 13) * 2) * Math.sin(y * 15 + z * 9)) * 0.045 + Math.max(0, 0.06 - Math.abs(x)) * 1.5; p.setXYZ(i, x * k * 0.92, y * k * 1.12, z * k * 0.92); }
  g.computeVertexNormals();
  made.add(g, plain(0xb06a26, smooth));
  return made;
}
/** A wooden barrel, one metre tall. */
export function barrel(s: Stage, at: At, spot: Spot = {}) {
  const made = thing(s, at, spot), { add } = made;
  add(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.38, 0.25], [0.41, 0.5], [0.38, 0.75], [0.3, 1], [0.27, 0.96], [0, 0.96]].map(([r, y]) => new THREE.Vector2(r, y)), 18), WOOD);
  for (const [y, r] of [[0.16, 0.36], [0.36, 0.405], [0.64, 0.405], [0.84, 0.36]]) add(new THREE.TorusGeometry(r, 0.02, 6, 28).rotateX(Math.PI / 2), DARK, [0, y, 0]);
  return made;
}
/** A box with a ribbon and a bow. */
export function present(s: Stage, at: At, w: number, h: number, material: THREE.Material, bow: THREE.Material, spot: Spot = {}) {
  const made = thing(s, at, spot), { add } = made;
  add(box(w, h, w), material, [0, h / 2, 0]);
  add(box(w * 1.02, h * 1.02, w * 0.16), bow, [0, h / 2, 0]);
  add(box(w * 0.16, h * 1.02, w * 1.02), bow, [0, h / 2, 0]);
  for (const side of [-1, 1]) add(new THREE.TorusGeometry(w * 0.15, w * 0.045, 8, 20).scale(1.3, 0.8, 1), bow, [side * w * 0.18, h + w * 0.1, 0], [0, 0, side * 0.5]);
  return made;
}
/** An old car, two metres and a half long; `flat_`: pressed, 0..1. */
export function car(s: Stage, at: At, material: THREE.Material, spot: Spot & { pressed?: number } = {}) {
  const made = thing(s, at, spot), { add } = made, k = 1 - (spot.pressed ?? 0);
  const side = new THREE.Shape([[-1.25, 0.2], [1.25, 0.2], [1.25, 0.2 + 0.4 * k], [0.7, 0.2 + 0.48 * k], [0.38, 0.2 + 0.85 * k], [-0.6, 0.2 + 0.85 * k], [-0.88, 0.2 + 0.5 * k], [-1.25, 0.2 + 0.45 * k]].map(([a, b]) => new THREE.Vector2(a, b)));
  add(new THREE.ExtrudeGeometry(side, { depth: 1, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), material, [0, 0, -0.5]);
  for (const z of [-0.56, 0.56]) { add(box(0.36, 0.22 * k, 0.02), BLACK, [0.12, 0.2 + 0.66 * k, z]); add(box(0.4, 0.22 * k, 0.02), BLACK, [-0.36, 0.2 + 0.66 * k, z]); for (const x of [-0.78, 0.8]) { add(rod(0.23, 0.23, 0.14, 20).rotateX(Math.PI / 2), DARK, [x, 0.22, z * 0.95]); add(rod(0.1, 0.1, 0.16, 12).rotateX(Math.PI / 2), STONE, [x, 0.22, z * 0.95]); } }
  return made;
}
/** A sailing ship of the old days, two metres long. */
export function sailer(s: Stage, at: At, material: THREE.Material, spot: Spot = {}) {
  const made = thing(s, at, spot), { add } = made, hull = new THREE.Shape([[-1, 0.42], [-0.8, 0], [0.7, 0], [1.05, 0.4], [0.6, 0.28], [-0.6, 0.28]].map(([a, b]) => new THREE.Vector2(a, b)));
  add(new THREE.ExtrudeGeometry(hull, { depth: 0.3, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }), material, [0, 0, -0.15]);
  for (const [x, h] of [[-0.55, 1.2], [0, 1.6], [0.5, 1.3]]) {
    add(rod(0.015, 0.022, h, 6), material, [x, 0.25 + h / 2, 0]);
    for (const [k, w] of [[0.36, 0.42], [0.68, 0.32]]) { const sail = new THREE.PlaneGeometry(w, h * 0.27, 8, 4), p = sail.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.1 * (1 - (p.getX(i) / w * 2) ** 2)); sail.computeVertexNormals(); add(sail, material === BLACK ? material : WHITE, [x, 0.3 + h * k, 0.02]); }
  }
  add(rod(0.01, 0.015, 0.5, 6), material, [1.12, 0.5, 0], [0, 0, -1.1]);
  return made;
}
/** An anvil on a stump, about one metre high. */
export function anvil(s: Stage, at: At, spot: Spot = {}) {
  const made = thing(s, at, spot), block = new THREE.Shape([[-0.6, 0.98], [-0.42, 0.78], [-0.2, 0.74], [-0.16, 0.6], [-0.32, 0.48], [0.32, 0.48], [0.16, 0.6], [0.2, 0.74], [0.4, 0.8], [0.4, 0.98]].map(([a, b]) => new THREE.Vector2(a, b)));
  made.add(new THREE.ExtrudeGeometry(block, { depth: 0.32, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), IRON, [0, 0, -0.16]);
  made.add(rod(0.4, 0.46, 0.5, 14), WOOD, [0, 0.24, 0]);
  return made;
}
/** A fire on crossed logs, one metre tall. */
export function fire(s: Stage, at: At, size: number, seed = 1) {
  const { add } = thing(s, at, { size }), roll = dice(seed);
  for (let i = 0; i < 5; i++) add(rod(0.05, 0.06, 1.05, 8).rotateZ(1.42), DARK, [0, 0.05, 0], [0, i * 0.63, 0]);
  for (let i = 0; i < 8; i++) { const a = i * 0.8, r = i ? 0.17 : 0, h = i ? roll(0.45, 0.8) : 1; add(strand([[Math.cos(a) * r, 0.1, Math.sin(a) * r], [Math.cos(a) * r * 1.5, 0.1 + h * 0.35, Math.sin(a) * r * 1.5], [Math.cos(a) * r * 0.7 + roll(-0.08, 0.08), h, Math.sin(a) * r * 0.7]], [0.09, 0.13, 0.003], 9, 16), flat(i % 2 ? 0xff7a10 : 0xffb020, 1.3)); }
}
/** Rows of tiles on a roof that comes down to the viewer. */
export function roof(s: Stage, at: At, wide: number, long: number, slope: number, material: THREE.Material = COAT, spot: Spot = {}) {
  const made = thing(s, at, spot), rows = Math.round(long / 0.28), n = Math.round(wide / 0.34), tile = new THREE.CylinderGeometry(0.17, 0.17, 0.34, 10, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), all = new THREE.InstancedMesh(tile, material, rows * n), m = new THREE.Object3D();
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const d = j * 0.28; m.position.set((i - (n - 1) / 2) * 0.34, -Math.sin(slope) * d + 0.05, Math.cos(slope) * d); m.rotation.set(slope - 0.09, 0, 0); m.updateMatrix(); all.setMatrixAt(j * n + i, m.matrix); }
  all.castShadow = all.receiveShadow = true;
  made.group.add(all);
  made.add(new THREE.PlaneGeometry(wide, long).translate(0, -long / 2, 0).rotateX(-Math.PI / 2 + slope), DARK);
  made.add(rod(0.15, 0.15, wide, 12).rotateZ(Math.PI / 2), material, [0, 0.08, 0]);
  return made;
}
/** A long body along a line, thin at the tail, with the head of a serpent at the end that looks along `gaze`. */
export function serpent(s: Stage, line: At[], thick: number, gaze: At, { jaw = 0.1, skin = GREY } = {}) {
  const curve = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(curve, 260, thick, 16), p = g.attributes.position, c = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 17) / 260; curve.getPointAt(k, c); q.fromBufferAttribute(p, i).sub(c).multiplyScalar(Math.min(1, 0.05 + k * 3) * (1 + 0.035 * Math.sin(k * 380))).add(c); p.setXYZ(i, q.x, q.y, q.z); }
  g.computeVertexNormals();
  s.put(g, skin);
  const { group, add } = thing(s, curve.getPointAt(1).toArray() as At, { size: thick * 2.3 });
  group.lookAt(...gaze);
  add(orb(0.5).scale(1, 0.62, 1.15), skin, [0, 0.03, 0.1]);
  add(orb(0.34).scale(1, 0.5, 1.6), skin, [0, 0.03, 0.6], [-jaw, 0, 0]);
  add(orb(0.3).scale(1, 0.32, 1.6), skin, [0, -0.14, 0.54], [jaw * 1.6, 0, 0]);
  if (jaw > 0.2) for (const x of [-0.16, 0.16]) add(new THREE.ConeGeometry(0.035, 0.24, 8).rotateX(Math.PI), WHITE, [x, -0.03 + jaw * 0.4, 0.95]);
  for (const x of [-1, 1]) { add(orb(0.11), flat(0xffb000, 1.2), [x * 0.35, 0.2, 0.36]); add(orb(0.05).scale(0.5, 1.8, 1), BLACK, [x * 0.41, 0.21, 0.42]); add(rod(0.012, 0.02, 0.6, 5).rotateX(Math.PI / 2 + 0.15), flat(0xd8203a), [x * 0.05, -0.05, 1.25], [0, x * 0.18, 0]); }
}
/** Curtains of a stage on both sides, and a valance over it. wide: of the opening. */
export function curtains(s: Stage, z: number, wide: number, tall: number, material: THREE.Material = RED, y = 0) {
  const drape = (w: number, h: number, folds: number, taper: number) => { const g = new THREE.PlaneGeometry(w, h, 120, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = p.getY(i) / h + 0.5; p.setX(i, p.getX(i) * (1 + taper * (1 - v))); p.setZ(i, Math.sin(u * folds * 6.283) * 0.13); } g.computeVertexNormals(); return g; };
  for (const side of [-1, 1]) { s.put(drape(wide * 0.5, tall, 6, 0.1), material, [side * wide * 0.72, y + tall / 2, z]); s.put(new THREE.TorusGeometry(wide * 0.2, 0.05, 8, 24).scale(1.3, 0.35, 0.6), GOLD, [side * wide * 0.74, y + tall * 0.38, z + 0.12]); }
  for (let i = 0; i < 4; i++) { const w = wide * 0.52, g = new THREE.CircleGeometry(w / 2, 40, Math.PI, Math.PI).scale(1, 0.75, 1); s.put(g, material, [(i - 1.5) * w, y + tall, z + 0.35 + (i % 2) * 0.05]); s.put(new THREE.TorusGeometry(w / 2, 0.04, 8, 40, Math.PI).rotateZ(Math.PI).scale(1, 0.75, 1), GOLD, [(i - 1.5) * w, y + tall, z + 0.38 + (i % 2) * 0.05]); }
  s.put(box(wide * 2.4, 1.6, 0.2), material, [0, y + tall + 0.75, z + 0.3]);
}
