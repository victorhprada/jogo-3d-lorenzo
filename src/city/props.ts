// Small models, all in metres with their front towards -Z. Attributes: position, normal, color, aMat
// (roughness, metalness, glow, share of the instance tint).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { random } from './layout.ts';

type Mat = [number, number, number, number];
const MATTE: Mat = [0.85, 0, 0, 0], STEEL: Mat = [0.5, 0.6, 0, 0];
const color = new THREE.Color();

/** Uniform part, ready to merge. */
export function part(geometry: THREE.BufferGeometry, hex: number, mat: Mat = MATTE, x = 0, y = 0, z = 0) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry, n = g.attributes.position.count;
  g.translate(x, y, z).deleteAttribute('uv');
  color.set(hex);
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => color.toArray()).flat(), 3));
  return g.setAttribute('aMat', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => mat).flat(), 4));
}
export const box = (w: number, h: number, d: number, hex: number, mat: Mat, x: number, y: number, z: number, tiltX = 0, tiltZ = 0) =>
  part(new THREE.BoxGeometry(w, h, d).rotateX(tiltX).rotateZ(tiltZ), hex, mat, x, y, z);
const tube = (r0: number, r1: number, h: number, sides: number, hex: number, mat: Mat, x: number, y: number, z: number, open = true) =>
  part(new THREE.CylinderGeometry(r1, r0, h, sides, 1, open), hex, mat, x, y + h / 2, z);
export const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts)!;

function lamp() {
  const pole = 0x3b403e;
  return merge([tube(0.17, 0.12, 0.9, 8, pole, STEEL, 0, 0, 0), tube(0.09, 0.06, 7.4, 6, pole, STEEL, 0, 0.9, 0),
    box(0.07, 0.07, 1.5, pole, STEEL, 0, 8.42, -0.7, 0.18), box(0.26, 0.12, 0.7, 0x6a706e, STEEL, 0, 8.55, -1.65), box(0.18, 0.03, 0.44, 0xfff2d8, [0.4, 0, 0.6, 0], 0, 8.48, -1.68)]);
}
function signal() {
  const pole = 0x4a4f4c, body = 0xb98a14, parts = [tube(0.15, 0.1, 5.8, 8, pole, STEEL, 0, 0, 0), box(0.09, 0.09, 6.4, pole, STEEL, 0, 5.6, -3.2)];
  for (const z of [-3.4, -6.2]) {
    parts.push(box(0.3, 0.95, 0.3, body, [0.45, 0.2, 0, 0], 0, 5.05, z));
    for (const x of [-0.16, 0.16]) [0x2a0806, 0x2a1c05, 0x0f9a4c].forEach((c, i) => parts.push(part(new THREE.CircleGeometry(0.1, 8).rotateY(Math.sign(x) * Math.PI / 2), c, [0.4, 0, i === 2 ? 3 : 0.1, 0], x, 5.35 - i * 0.3, z)));
  }
  parts.push(box(0.3, 0.34, 0.2, 0x1a1c1c, MATTE, 0, 2.6, 0.2), box(0.9, 0.2, 0.03, 0x1d5a36, [0.5, 0, 0.1, 0], 0, 3.3, 0));
  return merge(parts);
}
const hydrant = () => merge([tube(0.14, 0.12, 0.55, 8, 0x8a1c14, [0.5, 0.1, 0, 0], 0, 0, 0), part(new THREE.SphereGeometry(0.14, 8, 4), 0x9a9a96, STEEL, 0, 0.6, 0), box(0.42, 0.12, 0.12, 0x9a9a96, STEEL, 0, 0.42, 0)]);
/** Nearly flush cover: a rim around a sunken plate with raised ribs and dark vent slots between them. */
function manhole() {
  const profile = [[0.48, 0], [0.45, 0.045], [0.385, 0.045], [0.375, 0.02], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.LatheGeometry(profile, 18).toNonIndexed(), worn = 0x7d7870;
  body.computeVertexNormals();
  const parts = [part(body, 0x4e4b47, STEEL), tube(0.13, 0.12, 0.022, 8, worn, STEEL, 0, 0.02, 0, false)];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    parts.push(part(new THREE.BoxGeometry(0.05, 0.022, 0.17).translate(0, 0.031, 0.26).rotateY(a), worn, STEEL),
      part(new THREE.PlaneGeometry(0.06, 0.17).rotateX(-Math.PI / 2).translate(0, 0.03, 0.27).rotateY(a + Math.PI / 8), 0x040404));
  }
  return merge(parts);
}
const awning = () => merge([box(3.2, 0.04, 1.35, 0xffffff, [0.9, 0, 0, 1], 0, 0.02, -0.65, -0.42), box(3.2, 0.26, 0.03, 0xffffff, [0.9, 0, 0, 1], 0, -0.36, -1.27)]);
function escape() {
  const iron = 0x1e1f1f, m: Mat = [0.7, 0.3, 0, 0], parts = [box(3.2, 0.06, 1, iron, m, 0, 0, -0.55), box(3.68, 0.07, 0.05, iron, m, -0.2, 1.6, -0.5, 0, 1.06), box(3.68, 0.07, 0.05, iron, m, -0.2, 1.6, -0.92, 0, 1.06)];
  for (const y of [0.5, 0.95]) parts.push(box(3.2, 0.045, 0.045, iron, m, 0, y, -1.03), box(0.045, 0.045, 0.95, iron, m, -1.58, y, -0.55), box(0.045, 0.045, 0.95, iron, m, 1.58, y, -0.55));
  for (const x of [-1.05, -0.5, 0, 0.5, 1.05]) parts.push(box(0.03, 0.95, 0.03, iron, m, x, 0.48, -1.03));
  return merge(parts);
}
function tank() {
  const parts = [tube(1.65, 1.55, 3.3, 14, 0x5b4535, MATTE, 0, 2.7, 0), part(new THREE.ConeGeometry(1.75, 1.2, 14), 0x3d3a37, MATTE, 0, 6.6, 0), box(3.2, 0.2, 3.2, 0x35322f, MATTE, 0, 2.6, 0)];
  for (const y of [3.1, 4, 4.9, 5.7]) parts.push(tube(1.67, 1.66, 0.07, 14, 0x2a2826, STEEL, 0, y, 0));
  for (const x of [-1.2, 1.2]) for (const z of [-1.2, 1.2]) parts.push(box(0.16, 2.6, 0.16, 0x3a3735, STEEL, x, 1.3, z));
  for (const s of [-1, 1]) parts.push(box(3.2, 0.09, 0.09, 0x3a3735, STEEL, 0, 1.3, 1.2 * s, 0, 0.8 * s), box(0.09, 0.09, 3.2, 0x3a3735, STEEL, 1.2 * s, 1.3, 0, 0.8 * s));
  return merge(parts);
}
const unit = () => merge([box(1.9, 1.1, 1.3, 0x8f9391, [0.6, 0.3, 0, 0], 0, 0.75, 0), box(2, 0.2, 0.2, 0x4a4c4b, MATTE, 0, 0.1, 0.5), box(2, 0.2, 0.2, 0x4a4c4b, MATTE, 0, 0.1, -0.5),
  tube(0.48, 0.48, 0.12, 12, 0x2a2c2c, STEEL, 0, 1.3, 0, false), box(0.4, 0.4, 2.6, 0x9ea2a0, [0.5, 0.5, 0, 0], 1.2, 0.5, 0.9)]);
const bench = () => merge([box(1.8, 0.06, 0.45, 0x5a4330, MATTE, 0, 0.45, 0), box(1.8, 0.42, 0.05, 0x5a4330, MATTE, 0, 0.75, 0.24, 0.2), box(0.07, 0.45, 0.45, 0x2b2d2c, STEEL, -0.75, 0.22, 0), box(0.07, 0.45, 0.45, 0x2b2d2c, STEEL, 0.75, 0.22, 0)]);
const rail = () => {
  const iron = 0x2f3534, parts = [box(4, 0.07, 0.09, iron, STEEL, 0, 1.08, 0), box(4, 0.04, 0.04, iron, STEEL, 0, 0.75, 0), box(4, 0.04, 0.04, iron, STEEL, 0, 0.42, 0)];
  for (const x of [-2, 0]) parts.push(box(0.08, 1.08, 0.08, iron, STEEL, x, 0.54, 0));
  return merge(parts);
};
function rock() {
  const g = new THREE.IcosahedronGeometry(1.25, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = 0.86 + 0.2 * Math.sin(x * 2.7 + z * 1.9) * Math.cos(y * 3.1 - x) + 0.07 * Math.sin(z * 7 + y * 6);
    p.setXYZ(i, x * k, y * k * 0.72, z * k);
  }
  g.computeVertexNormals();
  return part(g, 0x6f6b64);
}

const trunk = () => merge([tube(0.22, 0.13, 3.6, 7, 0x4a3b2e, MATTE, 0, 0, 0), ...[0.4, 2.5, 4.4].map((a, i) => {
  const g = new THREE.CylinderGeometry(0.03, 0.09, 3, 5, 1, true).translate(0, 1.4, 0).rotateZ(0.55).rotateY(a);
  return part(g, 0x4a3b2e, MATTE, 0, 2.7 + i * 0.35, 0);
})]);

/** Leaf cards scattered through a few overlapping lobes; normals point out of the crown so it shades as one volume. */
function crown(cards: number, size: number) {
  const rnd = random(21), position: number[] = [], normal: number[] = [], uv: number[] = [], colors: number[] = [], index: number[] = [];
  const lobes = [[0, 5.9, 0, 2.3], [1.5, 5, 0.6, 1.7], [-1.2, 5.2, 1.1, 1.7], [-0.4, 4.9, -1.5, 1.8], [0.5, 7.3, 0.1, 1.5]];
  const n = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < cards; i++) {
    const [lx, ly, lz, r] = lobes[i % lobes.length];
    n.set(rnd() - 0.5, (rnd() - 0.42) * 0.95, rnd() - 0.5).normalize();
    const reach = r * (0.5 + 0.6 * rnd()), s = size * (0.8 + 0.45 * rnd());
    p.set(lx, ly, lz).addScaledVector(n, reach);
    u.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(n).normalize();
    v.crossVectors(n, u).addScaledVector(n, (rnd() - 0.5) * 4).normalize();
    const out = p.clone().sub(new THREE.Vector3(0, 5.2, 0)), shade = THREE.MathUtils.clamp(0.5 + out.length() * 0.13 + out.y * 0.07, 0.42, 1.1);
    out.normalize().lerp(n, 0.35).normalize();
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      position.push(p.x + (u.x * a + v.x * b) * s, p.y + (u.y * a + v.y * b) * s, p.z + (u.z * a + v.z * b) * s);
      normal.push(out.x, out.y, out.z); uv.push((a + 1) / 2, (b + 1) / 2); colors.push(shade, shade, shade);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const g = new THREE.BufferGeometry().setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return g;
}

/** Walker facing -Z. aBody as the people material reads it; +Z is backwards, so a positive swing kicks back. */
function person(near: boolean) {
  const parts: THREE.BufferGeometry[] = [], s = near ? 8 : 4;
  const add = (g: THREE.BufferGeometry, body: [number, number, number], x: number, y: number, z = 0) => {
    const p = (g.index ? g.toNonIndexed() : g).translate(x, y, z).deleteAttribute('uv');
    parts.push(p.setAttribute('aBody', new THREE.Float32BufferAttribute(Array.from({ length: p.attributes.position.count }, () => body).flat(), 3)));
  };
  add(new THREE.CylinderGeometry(0.21, 0.165, 0.5, s, 1).scale(1, 1, 0.6), [0, 0, 0], 0, 1.19);
  add(new THREE.SphereGeometry(0.21, s, near ? 4 : 2, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 0.6), [0, 0, 0], 0, 1.44);
  add(new THREE.CylinderGeometry(0.165, 0.175, 0.16, s, 1).scale(1, 1, 0.66), [1, 0, 0], 0, 0.89);
  add(new THREE.SphereGeometry(0.105, s, near ? 6 : 3).scale(0.85, 1.12, 1), [2, 0, 0], 0, 1.66);
  add(new THREE.SphereGeometry(0.115, s, near ? 4 : 2, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(0.88, 1.1, 1), [3, 0, 0], 0, 1.68, 0.018);
  if (near) add(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 6, 1), [2, 0, 0], 0, 1.53);
  for (const side of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.085, 0.055, 0.82, near ? 6 : 3, 1), [1, side * 0.48, 0.9], side * 0.09, 0.47);
    add(new THREE.CylinderGeometry(0.055, 0.04, 0.54, near ? 6 : 3, 1).rotateZ(side * 0.08), [0, side * -0.4, 1.42], side * 0.245, 1.17);
    if (!near) continue;
    add(new THREE.SphereGeometry(0.045, 5, 4), [2, side * -0.4, 1.42], side * 0.27, 0.87);
    add(new THREE.BoxGeometry(0.09, 0.08, 0.26), [4, side * 0.48, 0.9], side * 0.09, 0.05, -0.045);
  }
  return merge(parts);
}

/** Five bent blades, 20 cm tall before scaling. */
function tuft() {
  const position: number[] = [], normal: number[] = [];
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257, x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05, tall = 0.14 + 0.015 * i, w = 0.011;
    position.push(x - z * w * 20, 0, z + x * w * 20, x + z * w * 20, 0, z - x * w * 20, x * 2.4, tall, z * 2.4);
    normal.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
}

// --- Asgard.
const WOOD = 0x6b4c30, DARK_WOOD = 0x40301f, PALE_WOOD = 0x9a7a52, IRON = 0x55585c, ROPE = 0xa08a5e, BRONZE = 0xa8742c, WOOL = 0xc9b997, STONE = 0x7b776f, THATCH = 0xb0934e;
const PAINTS = [[0x8a2f22, 0xc9b27a], [0x2f4f73, 0xc9b997], [0x2b2622, 0xb5862e], [0x55663a, 0xc9b997]];
const TINTED: Mat = [0.9, 0, 0, 1], EMBER: Mat = [0.6, 0, 3, 0];
const log = (r: number, length: number, hex: number, x: number, y: number, z: number, turnX = 0, turnZ = 0, sides = 6) =>
  part(new THREE.CylinderGeometry(r, r, length, sides).rotateX(turnX).rotateZ(turnZ), hex, MATTE, x, y, z);

/** Round shield facing -Z, quartered in two paints, with an iron boss and rim. */
function shield(r: number, [first, second]: number[], x: number, y: number, z: number, turn = 0) {
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, hex: number, mat: Mat, out: number) => parts.push(part(g.rotateY(Math.PI).translate(0, 0, -out).rotateY(turn), hex, mat, x, y, z));
  for (let i = 0; i < 8; i++) add(new THREE.CircleGeometry(r, 2, (i * Math.PI) / 4, Math.PI / 4), i % 2 ? first : second, MATTE, 0.03);
  add(new THREE.CylinderGeometry(r, r, 0.03, 16, 1, true).rotateX(Math.PI / 2), IRON, STEEL, 0.015);
  add(new THREE.ConeGeometry(r * 0.24, 0.1, 8).rotateX(Math.PI / 2), IRON, STEEL, 0.07);
  return parts;
}
const spear = (x: number, z: number, tiltX: number) => [log(0.018, 2.3, PALE_WOOD, x, 1.2, z, tiltX, 0, 5),
  part(new THREE.ConeGeometry(0.05, 0.32, 4).translate(0, 1.3, 0).rotateX(tiltX), IRON, STEEL, x, 1.2, z)];

/** Plank door between carved posts, under a lintel whose boards cross. The wall is at z = 0. */
const door = () => merge([box(1.15, 2, 0.06, 0x5a4028, MATTE, 0, 1, -0.05), ...[-0.38, 0, 0.38].map((x) => box(0.03, 2, 0.02, 0x24190f, MATTE, x + 0.19, 1, -0.085)),
  ...[-0.68, 0.68].map((x) => box(0.2, 2.25, 0.18, DARK_WOOD, MATTE, x, 1.12, -0.09)), box(1.75, 0.22, 0.2, DARK_WOOD, MATTE, 0, 2.28, -0.1),
  box(1.1, 0.13, 0.08, BRONZE, MATTE, 0.36, 2.62, -0.12, 0, -0.5), box(1.1, 0.13, 0.08, BRONZE, MATTE, -0.36, 2.62, -0.12, 0, 0.5),
  ...[0.55, 1.5].map((y) => box(0.95, 0.07, 0.03, IRON, STEEL, 0, y, -0.09))]);

/** Hearth of stones with a cauldron over the flames. */
function fire() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) parts.push(part(new THREE.IcosahedronGeometry(0.17 + 0.03 * (i % 3), 0), i % 2 ? STONE : 0x5b5751, MATTE, Math.cos(i * 0.698) * 0.72, 0.1, Math.sin(i * 0.698) * 0.72));
  for (let i = 0; i < 4; i++) parts.push(part(new THREE.CylinderGeometry(0.07, 0.07, 1, 6).rotateX(1.25).rotateY(i * 1.571 + 0.4), 0x2a1d14, MATTE, 0, 0.16, 0));
  [[0, 0, 0.24, 0.75], [0.17, 0.1, 0.15, 0.5], [-0.15, 0.12, 0.16, 0.55], [0.02, -0.18, 0.14, 0.45]].forEach(([x, z, r, h], i) => parts.push(part(new THREE.ConeGeometry(r, h, 6), i ? 0xff5a10 : 0xffa030, EMBER, x, 0.12 + h / 2, z)));
  for (let i = 0; i < 3; i++) parts.push(part(new THREE.CylinderGeometry(0.03, 0.035, 2, 5).rotateX(0.42).translate(0, 0.95, 0.42).rotateY(i * 2.094), DARK_WOOD));
  parts.push(tube(0.2, 0.29, 0.3, 10, 0x25262a, STEEL, 0, 0.95, 0), tube(0.012, 0.012, 0.6, 4, IRON, STEEL, 0, 1.25, 0), part(new THREE.CircleGeometry(0.27, 10).rotateX(-Math.PI / 2), 0x4a3018, MATTE, 0, 1.2, 0),
    part(new THREE.CircleGeometry(0.2, 10).rotateX(Math.PI / 2), 0x25262a, STEEL, 0, 0.95, 0));
  return merge(parts);
}
const barrel = () => merge([tube(0.29, 0.37, 0.45, 12, WOOD, MATTE, 0, 0, 0), tube(0.37, 0.29, 0.45, 12, WOOD, MATTE, 0, 0.45, 0), part(new THREE.CircleGeometry(0.29, 12).rotateX(-Math.PI / 2), PALE_WOOD, MATTE, 0, 0.87, 0),
  ...[0.12, 0.3, 0.55, 0.73].map((y) => tube(y < 0.45 ? 0.3 + y * 0.17 : 0.46 - y * 0.17, y < 0.45 ? 0.31 + y * 0.17 : 0.45 - y * 0.17, 0.05, 12, 0x33291f, STEEL, 0, y, 0))]);
/** Three slatted crates in a pile, one of them open and full of apples. */
function crate() {
  const parts: THREE.BufferGeometry[] = [];
  for (const [x, y, z, w] of [[-0.45, 0, 0, 0.8], [0.45, 0, 0.05, 0.72], [-0.35, 0.8, 0.02, 0.6]]) {
    parts.push(box(w * 0.94, w * 0.94, w * 0.94, 0x3a2b1c, MATTE, x, y + w / 2, z));
    for (const k of [0.14, 0.5, 0.86]) parts.push(box(w, w * 0.26, w, PALE_WOOD, MATTE, x, y + w * k, z));
  }
  for (let i = 0; i < 9; i++) parts.push(part(new THREE.IcosahedronGeometry(0.09, 0), i % 3 ? 0x9a2f1f : 0x8f8a33, MATTE, 0.27 + (i % 3) * 0.18, 0.75, -0.13 + Math.floor(i / 3) * 0.18));
  return merge(parts);
}
/** Firewood stacked between stakes, split ends to the front. */
function woodpile() {
  const parts: THREE.BufferGeometry[] = [box(3, 0.05, 1.05, DARK_WOOD, MATTE, 0, 1.28, 0, 0.1)];
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9 - (row % 2); i++) {
    const x = -1.24 + i * 0.31 + (row % 2) * 0.155, y = 0.16 + row * 0.27;
    parts.push(part(new THREE.CylinderGeometry(0.155, 0.155, 0.85, 6, 1, true).rotateX(Math.PI / 2), 0x57402b, MATTE, x, y, 0), part(new THREE.CircleGeometry(0.15, 6).rotateY(Math.PI), (i + row) % 3 ? 0xb8935f : 0x9a774a, MATTE, x, y, -0.425));
  }
  for (const x of [-1.45, 1.45]) parts.push(box(0.08, 1.35, 0.08, DARK_WOOD, MATTE, x, 0.67, -0.3), box(0.08, 1.35, 0.08, DARK_WOOD, MATTE, x, 0.67, 0.3));
  return merge(parts);
}
/** Two-wheeled cart resting on its shafts. */
function cart() {
  const parts = [box(1.3, 0.08, 2.2, WOOD, MATTE, 0, 0.72, 0.2), box(1.3, 0.4, 0.06, WOOD, MATTE, 0, 0.95, 1.3), log(0.05, 1.8, DARK_WOOD, 0, 0.55, 0.3, 0, Math.PI / 2)];
  for (const s of [-1, 1]) {
    parts.push(box(0.06, 0.4, 2.2, WOOD, MATTE, s * 0.65, 0.95, 0.2), box(0.08, 0.08, 2.2, DARK_WOOD, MATTE, s * 0.5, 0.44, -1.8, -0.28),
      part(new THREE.TorusGeometry(0.52, 0.055, 4, 14).rotateY(Math.PI / 2), DARK_WOOD, MATTE, s * 0.82, 0.55, 0.3), log(0.1, 0.16, DARK_WOOD, s * 0.82, 0.55, 0.3, 0, Math.PI / 2, 8));
    for (let i = 0; i < 4; i++) parts.push(box(0.05, 1, 0.06, PALE_WOOD, MATTE, s * 0.82, 0.55, 0.3, i * 0.785));
  }
  for (const [x, z, r] of [[-0.25, 0.7, 0.33], [0.28, 0.5, 0.3], [0, -0.1, 0.34], [0.05, 0.4, 0.3]]) parts.push(part(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.75, 1), z === 0.4 ? 0x8b7a54 : 0xa8946a, MATTE, x, z === 0.4 ? 1.2 : 0.96, z));
  return merge(parts);
}
function well() {
  const parts = [tube(0.95, 0.9, 0.85, 12, STONE, MATTE, 0, 0, 0), part(new THREE.CylinderGeometry(0.68, 0.68, 0.8, 12, 1, true).scale(-1, 1, 1), 0x2f2c28, MATTE, 0, 0.45, 0),
    part(new THREE.RingGeometry(0.66, 0.97, 12).rotateX(-Math.PI / 2), 0x8f8a80, MATTE, 0, 0.85, 0), part(new THREE.CircleGeometry(0.68, 12).rotateX(-Math.PI / 2), 0x0c1a20, [0.2, 0, 0, 0], 0, 0.3, 0),
    log(0.09, 2, PALE_WOOD, 0, 1.75, 0, 0, Math.PI / 2, 8), tube(0.015, 0.015, 0.6, 4, ROPE, MATTE, 0.15, 1.15, 0), tube(0.13, 0.17, 0.28, 8, WOOD, MATTE, 0.15, 0.9, 0)];
  for (const s of [-1, 1]) parts.push(box(0.14, 2.5, 0.14, DARK_WOOD, MATTE, s * 1.02, 1.25, 0), box(2.7, 0.07, 1.05, 0x5f4a33, MATTE, 0, 2.62, s * 0.42, s * 0.7));
  return merge(parts);
}
/** Market stall under a striped cloth in the tint, with bread, pots, furs and rolls of cloth on the counter. */
function stall() {
  const parts = [box(3.4, 0.08, 1, PALE_WOOD, MATTE, 0, 0.92, -0.5), box(3.3, 0.85, 0.06, WOOD, MATTE, 0, 0.45, -0.92), box(3.2, 0.06, 0.6, WOOD, MATTE, 0, 0.5, 1)];
  for (const x of [-1.7, 1.7]) parts.push(box(0.1, 2.35, 0.1, DARK_WOOD, MATTE, x, 1.17, -1.05), box(0.1, 2.75, 0.1, DARK_WOOD, MATTE, x, 1.37, 1.15));
  for (let i = 0; i < 6; i++) {
    const x = -1.5 + i * 0.6, mat = i % 2 ? MATTE : TINTED, hex = i % 2 ? WOOL : 0xffffff;
    parts.push(box(0.6, 0.04, 2.75, hex, mat, x, 2.55, 0, -0.17), box(0.6, 0.3, 0.03, hex, mat, x, 2.17, -1.36));
  }
  for (let i = 0; i < 5; i++) parts.push(part(new THREE.SphereGeometry(0.13, 7, 4).scale(1.3, 0.7, 1), 0xa06a30, MATTE, -1.4 + (i % 3) * 0.3, 1.03, -0.65 + Math.floor(i / 3) * 0.28));
  for (let i = 0; i < 3; i++) parts.push(tube(0.1, 0.14, 0.2, 8, 0x8a4f33, MATTE, -0.35 + i * 0.3, 0.96, -0.6 + (i % 2) * 0.2), tube(0.14, 0.08, 0.1, 8, 0x8a4f33, MATTE, -0.35 + i * 0.3, 1.16, -0.6 + (i % 2) * 0.2));
  [0x8a2f22, 0x2f4f73, 0xb58a34].forEach((hex, i) => parts.push(log(0.09, 0.75, hex, 0.8 + i * 0.22, 1.05, -0.5, Math.PI / 2, 0, 8)));
  parts.push(box(0.8, 0.5, 0.5, 0x3d2b1c, MATTE, -1, 0.78, 1), box(0.7, 0.3, 0.5, 0x7a6a4c, MATTE, 0.6, 0.68, 1));
  return merge(parts);
}
const shieldRack = () => merge([...[-1.6, 1.6].map((x) => box(0.12, 1.5, 0.12, DARK_WOOD, MATTE, x, 0.75, 0)), box(3.4, 0.1, 0.1, DARK_WOOD, MATTE, 0, 1.35, 0), box(3.4, 0.1, 0.1, DARK_WOOD, MATTE, 0, 0.35, 0),
  ...PAINTS.flatMap((paint, i) => shield(0.42, paint, -1.23 + i * 0.82, 0.85, -0.06))]);
const spearRack = () => merge([...[-1.1, 1.1].map((x) => box(0.12, 1.4, 0.12, DARK_WOOD, MATTE, x, 0.7, 0.05)), box(2.4, 0.1, 0.1, DARK_WOOD, MATTE, 0, 1.3, 0.05), box(2.4, 0.06, 0.5, WOOD, MATTE, 0, 0.06, -0.15),
  ...[-0.9, -0.55, -0.2, 0.15].flatMap((x) => spear(x, -0.12, 0.12)),
  ...[0.5, 0.85].flatMap((x) => [log(0.025, 1.15, PALE_WOOD, x, 0.66, -0.1, 0.14), box(0.24, 0.2, 0.03, IRON, STEEL, x + 0.1, 1.12, -0.04)])]);
/** Anvil on its stump, with hammer and quenching tub. */
const anvil = () => merge([tube(0.32, 0.28, 0.55, 9, 0x57402b, MATTE, 0, 0, 0, false), box(0.2, 0.14, 0.24, IRON, STEEL, 0, 0.62, 0), box(0.6, 0.14, 0.2, 0x6d7176, STEEL, 0, 0.75, 0),
  part(new THREE.ConeGeometry(0.09, 0.3, 6).rotateZ(Math.PI / 2), 0x6d7176, STEEL, -0.44, 0.76, 0), log(0.02, 0.4, PALE_WOOD, 0.12, 0.85, 0, Math.PI / 2), box(0.08, 0.08, 0.16, IRON, STEEL, 0.12, 0.87, -0.2),
  tube(0.3, 0.36, 0.5, 10, WOOD, MATTE, 1, 0, 0.1), part(new THREE.CircleGeometry(0.34, 10).rotateX(-Math.PI / 2), 0x16262c, [0.2, 0, 0, 0], 1, 0.44, 0.1)]);
/** Tall standard: a cloth in the tint, swallow-tailed, with a golden knot of two rings. */
function banner() {
  const parts = [tube(0.07, 0.05, 6.2, 7, DARK_WOOD, MATTE, 0, 0, 0), log(0.04, 1.9, DARK_WOOD, 0, 5.75, -0.08, 0, Math.PI / 2), part(new THREE.ConeGeometry(0.1, 0.45, 6), BRONZE, STEEL, 0, 6.4, 0)];
  for (const s of [-1, 1]) {
    parts.push(box(0.8, 2.6, 0.025, 0xffffff, TINTED, s * 0.4, 4.4, -0.1), box(0.07, 2.6, 0.035, BRONZE, MATTE, s * 0.78, 4.4, -0.1), box(0.42, 0.75, 0.025, 0xffffff, TINTED, s * 0.59, 2.75, -0.1));
    parts.push(part(new THREE.TorusGeometry(0.3, 0.045, 4, 16), BRONZE, MATTE, s * 0.16, 4.5, -0.1));
  }
  return merge([...parts, box(1.6, 0.1, 0.035, BRONZE, MATTE, 0, 3.15, -0.1)]);
}
/** Raised stone with a painted band of runes that coils round a knot. */
function runestone() {
  const g = new THREE.BoxGeometry(1.5, 2.7, 0.42, 4, 6, 1).translate(0, 1.35, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = 1 - 0.42 * Math.max(0, y / 2.7 - 0.45) ** 1.3 * 2 + 0.04 * Math.sin(y * 5 + x * 3);
    p.setXYZ(i, x * k, y - Math.abs(x) * Math.max(0, y - 2) * 0.35, z + 0.03 * Math.sin(x * 4 + y * 3));
  }
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  const parts = [part(flat, STONE)], red = 0x8a2a1c;
  for (const [x, y, r, a] of [[0, 1.55, 0.42, 4.7], [0, 1.55, 0.27, 6.28]]) parts.push(part(new THREE.TorusGeometry(r, 0.03, 4, 18, a), red, MATTE, x, y, -0.22));
  for (let i = 0; i < 7; i++) {
    const y = 0.35 + (i % 2) * 0.32, x = -0.45 + i * 0.15;
    parts.push(box(0.025, 0.24, 0.04, red, MATTE, x, y, -0.23), box(0.1, 0.025, 0.04, red, MATTE, x + 0.04, y + 0.05 - (i % 3) * 0.05, -0.23, 0, i % 2 ? 0.7 : -0.7));
  }
  return merge(parts);
}
/** Cod drying head down on poles. */
function fishRack() {
  const parts: THREE.BufferGeometry[] = [];
  for (const x of [-1.8, 1.8]) for (const s of [-1, 1]) parts.push(box(0.09, 2.5, 0.09, DARK_WOOD, MATTE, x, 1.17, s * 0.42, -s * 0.33));
  for (const [y, z] of [[2.25, 0], [1.45, -0.36], [1.45, 0.36]]) {
    parts.push(log(0.04, 4, PALE_WOOD, 0, y, z, 0, Math.PI / 2, 5));
    for (let i = 0; i < 9; i++) parts.push(part(new THREE.ConeGeometry(0.09, 0.55, 4).rotateY(0.785).scale(0.55, 1, 1), i % 3 ? 0xb9b2a0 : 0x9aa0a0, MATTE, -1.55 + i * 0.39, y - 0.3, z), box(0.02, 0.1, 0.2, 0x8c8878, MATTE, -1.55 + i * 0.39, y - 0.02, z));
  }
  return merge(parts);
}
/** Three metres of wattle. */
const fence = () => merge([...[-1.5, -0.5, 0.5].map((x) => box(0.09, 1.15, 0.09, DARK_WOOD, MATTE, x, 0.57, 0)), ...[0.25, 0.5, 0.75, 1].map((y, i) => box(3, 0.13, 0.05, i % 2 ? WOOD : 0x7a5f40, MATTE, 0, y, i % 2 ? 0.04 : -0.04))]);
const haystack = () => merge([tube(1.35, 1.5, 1, 10, THATCH, MATTE, 0, 0, 0), part(new THREE.ConeGeometry(1.55, 1.5, 10), 0xa3864a, MATTE, 0, 1.75, 0), tube(0.05, 0.04, 3, 5, DARK_WOOD, MATTE, 0, 0, 0)]);

/** Clinker hull along z with the bow towards -Z and the waterline at y = 0: half its length, half its beam, height amidships. */
function hull(half: number, beam: number, rise: number, stem: number) {
  const n = 14, rows = 5, parts: THREE.BufferGeometry[] = [];
  const at = (i: number, j: number, side: number) => {
    const t = (i / n) * 2 - 1, k = Math.abs(t), sheer = rise + stem * k ** 3.5, keel = -0.5 + (sheer + 0.5) * 0.92 * k ** 5, v = j / rows;
    return [side * beam * (1 - k ** 2.6) * v ** 0.55 + side * 0.04, keel + (sheer - keel) * v, t * half];
  };
  for (const side of [-1, 1]) for (let j = 0; j < rows; j++) {
    const position: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = at(i, j, side), b = at(i + 1, j, side), c = at(i + 1, j + 1, side), d = at(i, j + 1, side);
      const out = [...a, ...b, ...c, ...a, ...c, ...d], inside = [...a, ...c, ...b, ...a, ...d, ...c];
      position.push(...out, ...inside);
    }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((position.length / 3) * 2), 2));
    g.computeVertexNormals();
    parts.push(part(g, j === rows - 1 ? 0x2f2318 : j % 2 ? 0x5a4029 : 0x6b4d32));
  }
  return parts;
}
/** Longship under a striped sail, shields along both sides, bow and stern rising into spirals. */
function ship() {
  const half = 11, parts = [...hull(half, 2.4, 1.05, 2.4), box(3.7, 0.06, 8.4, 0x7d6040, MATTE, 0, 0.42, 0), box(2.1, 0.06, 13, 0x7d6040, MATTE, 0, 0.44, 0), tube(0.17, 0.11, 9.5, 8, PALE_WOOD, MATTE, 0, 0.4, 0), log(0.09, 7.6, PALE_WOOD, 0, 9.1, -0.2, 0, Math.PI / 2, 7)];
  for (const s of [-1, 1]) {
    parts.push(part(new THREE.TorusGeometry(0.55, 0.13, 6, 14, 4.9).rotateZ(-0.6).rotateY(s * -Math.PI / 2), 0x3a2a1b, MATTE, 0, 3.9, s * (half - 0.45)), box(0.2, 0.7, 0.3, 0x3a2a1b, MATTE, 0, 3.55, s * (half + 0.02)));
    for (let i = 0; i < 9; i++) parts.push(...shield(0.46, PAINTS[i % 4], s * (2.42 * (1 - (Math.abs(i - 4) * 0.115) ** 2.2)), 1.05, -5 + i * 1.25, s * -Math.PI / 2));
    for (const z of [-half + 1.2, half - 1.2]) parts.push(box(0.025, Math.hypot(7, 9), 0.025, ROPE, MATTE, 0, 6, z / 2, Math.atan2(z, 7.2)));
  }
  for (let i = 0; i < 6; i++) parts.push(box(3.6 - Math.max(0, i - 3) * 0.5, 0.08, 0.35, WOOD, MATTE, 0, 0.75, (i % 2 ? -1 : 1) * (1.4 + Math.floor(i / 2) * 1.9)));
  for (let i = 0; i < 8; i++) for (const back of [0, 1]) {
    const g = new THREE.PlaneGeometry(0.9, 5.6, 1, 5).translate(-3.15 + i * 0.9, 0, 0), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) p.setZ(k, -1.5 * (1 - (p.getX(k) / 5) ** 2) * (1 - (p.getY(k) / 2.9) ** 2));
    if (back) g.setIndex([...g.index!.array].reverse());
    g.computeVertexNormals();
    parts.push(part(g, i % 2 ? 0xd6c9a8 : 0xffffff, i % 2 ? MATTE : TINTED, 0, 6.25, -0.25));
  }
  return merge(parts);
}
const rowboat = () => merge([...hull(2.7, 0.85, 0.5, 0.45), ...[-0.9, 0.3, 1.4].map((z) => box(1.45, 0.05, 0.28, PALE_WOOD, MATTE, 0, 0.36, z)), ...[-0.25, 0.3].map((x) => box(0.05, 0.05, 3, PALE_WOOD, MATTE, x, 0.45, 0.2, 0.04))]);

/** Villager facing -Z; one body carries every garment and the shader keeps what each one wears. aBody as the Norse material reads it. */
function villager(near: boolean) {
  const parts: THREE.BufferGeometry[] = [], s = near ? 10 : 5, MEN = 16, WOMEN = 32, WARRIORS = 48, CLOAKED = 64, BEARDED = 80;
  const add = (g: THREE.BufferGeometry, body: [number, number, number], x: number, y: number, z = 0) => {
    const p = (g.index ? g.toNonIndexed() : g).translate(x, y, z).deleteAttribute('uv');
    parts.push(p.setAttribute('aBody', new THREE.Float32BufferAttribute(Array.from({ length: p.attributes.position.count }, () => body).flat(), 3)));
  };
  /** Open tube, flattened front to back. */
  const cloth = (top: number, bottom: number, y1: number, y0: number, part: number, deep = 0.66, sides = s) => add(new THREE.CylinderGeometry(top, bottom, y1 - y0, sides, 1, true).scale(1, 1, deep), [part, 0, 0], 0, (y0 + y1) / 2);
  cloth(0.21, 0.17, 1.44, 0.98, 0, 0.62);
  add(new THREE.SphereGeometry(0.21, s, near ? 4 : 2, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 0.62), [0, 0, 0], 0, 1.44);
  cloth(0.172, 0.27, 1, 0.56, MEN, 0.85);
  cloth(0.182, 0.182, 1.02, 0.96, 4);
  cloth(0.172, 0.31, 1, 0.1, WOMEN + 12, 0.85);
  cloth(0.215, 0.305, 1.34, 0.32, WOMEN + 6, 0.87);
  add(new THREE.SphereGeometry(0.105, s, near ? 7 : 3).scale(0.85, 1.12, 1), [2, 0, 0], 0, 1.66);
  add(new THREE.SphereGeometry(0.118, s, near ? 5 : 2, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(0.9, 1.1, 1), [3, 0, 0], 0, 1.68, 0.022);
  add(new THREE.CylinderGeometry(0.08, 0.11, 0.24, near ? 7 : 4, 1).scale(1, 1, 0.55), [3, 0, 0], 0, 1.58, 0.07);
  add(new THREE.ConeGeometry(0.078, 0.24, near ? 7 : 4).rotateX(Math.PI).scale(1, 1, 0.75), [BEARDED + 3, 0, 0], 0, 1.52, -0.075);
  // The cloak hangs down the back from a collar of fur.
  add(new THREE.CylinderGeometry(0.2, 0.34, 0.98, near ? 8 : 3, near ? 3 : 1, true, -1.45, 2.9).scale(1, 1, 0.8), [CLOAKED + 5, 0, 0], 0, 0.98, 0.04);
  cloth(0.13, 0.25, 1.56, 1.42, CLOAKED + 11, 0.75);
  add(new THREE.SphereGeometry(0.128, s, near ? 4 : 2, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.92, 1.25, 1.02), [WARRIORS + 7, 0, 0], 0, 1.7, 0.01);
  for (let i = 0, n = near ? 8 : 4; i < n; i++) add(new THREE.CircleGeometry(0.4, near ? 3 : 2, (i * Math.PI * 2) / n, (Math.PI * 2) / n).rotateY(-Math.PI / 2), [WARRIORS + 9 + (i % 2), 0.4, 1.42], -0.37, 1);
  add(new THREE.CylinderGeometry(0.014, 0.014, 2.1, near ? 5 : 3, 1, true), [WARRIORS + 8, -0.4, 1.42], 0.3, 1.1);
  add(new THREE.ConeGeometry(0.045, 0.3, 4), [WARRIORS + 7, -0.4, 1.42], 0.3, 2.28);
  if (near) {
    add(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 6, 1), [2, 0, 0], 0, 1.53);
    add(new THREE.ConeGeometry(0.018, 0.05, 4), [2, 0, 0], 0, 1.655, -0.108);
    add(new THREE.BoxGeometry(0.075, 0.02, 0.02), [BEARDED + 3, 0, 0], 0, 1.618, -0.104);
    add(new THREE.BoxGeometry(0.05, 0.06, 0.02), [13, 0, 0], 0, 0.99, -0.12);
    add(new THREE.BoxGeometry(0.022, 0.12, 0.02), [WARRIORS + 7, 0, 0], 0, 1.68, -0.125);
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.03, s, 1, true).scale(0.92, 1, 1.02), [WARRIORS + 13, 0, 0], 0, 1.71, 0.01);
    add(new THREE.ConeGeometry(0.09, 0.08, 7).rotateZ(Math.PI / 2), [WARRIORS + 7, 0.4, 1.42], -0.4, 1);
    add(new THREE.TorusGeometry(0.4, 0.014, 4, 18).rotateY(Math.PI / 2), [WARRIORS + 7, 0.4, 1.42], -0.37, 1);
    // Seams of the tunic in a contrasting band.
    cloth(0.262, 0.274, 0.6, 0.55, MEN + 12, 0.86);
  }
  for (const side of [-1, 1]) {
    if (near) add(new THREE.SphereGeometry(0.066, 7, 5), [0, side * -0.4, 1.42], side * 0.215, 1.415);
    add(new THREE.CylinderGeometry(0.085, 0.055, 0.82, near ? 6 : 3, 1), [1, side * 0.48, 0.9], side * 0.09, 0.47);
    add(new THREE.CylinderGeometry(0.056, 0.044, 0.54, near ? 7 : 3, 1).rotateZ(side * 0.08), [0, side * -0.4, 1.42], side * 0.245, 1.17);
    add(new THREE.CylinderGeometry(0.078, 0.062, 0.3, near ? 7 : 3, 1), [4, side * 0.48, 0.9], side * 0.09, 0.2);
    add(new THREE.CylinderGeometry(0.03, 0.014, 0.42, near ? 5 : 3, 1).rotateX(0.12), [WOMEN + 3, 0, 0], side * 0.085, 1.4, -0.125);
    if (!near) continue;
    add(new THREE.SphereGeometry(0.045, 6, 4), [2, side * -0.4, 1.42], side * 0.27, 0.87);
    add(new THREE.CylinderGeometry(0.049, 0.047, 0.05, 7, 1, true).rotateZ(side * 0.08), [4, side * -0.4, 1.42], side * 0.265, 0.95);
    add(new THREE.BoxGeometry(0.095, 0.08, 0.26), [4, side * 0.48, 0.9], side * 0.09, 0.05, -0.045);
    add(new THREE.BoxGeometry(0.018, 0.012, 0.012), [4, 0, 0], side * 0.034, 1.685, -0.097);
    add(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 7).rotateX(Math.PI / 2), [WOMEN + 13, 0, 0], side * 0.09, 1.33, -0.19);
    add(new THREE.CylinderGeometry(0.026, 0.02, 0.03, 5), [WOMEN + 13, 0, 0], side * 0.085, 1.22, -0.16);
  }
  return merge(parts);
}

export const createNorseModels = () => ({
  doors: door(), fires: fire(), barrels: barrel(), crates: crate(), wood: woodpile(), carts: cart(), wells: well(), stalls: stall(), shields: shieldRack(), spears: spearRack(), anvils: anvil(),
  banners: banner(), runes: runestone(), fish: fishRack(), fences: fence(), hay: haystack(), ships: ship(), boats: rowboat(), person: villager(true), personFar: villager(false),
});

export const createModels = () => ({
  lamp: lamp(), signal: signal(), hydrant: hydrant(), manhole: manhole(), awning: awning(), escape: escape(),
  tank: tank(), unit: unit(), bench: bench(), rail: rail(), rock: rock(), trunk: trunk(), tuft: tuft(), person: person(true), personFar: person(false), crown: crown(210, 0.6), crownFar: crown(13, 1.75),
});
