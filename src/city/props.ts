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

export const createModels = () => ({
  lamp: lamp(), signal: signal(), hydrant: hydrant(), manhole: manhole(), awning: awning(), escape: escape(),
  tank: tank(), unit: unit(), bench: bench(), rail: rail(), rock: rock(), trunk: trunk(), tuft: tuft(), person: person(true), personFar: person(false), crown: crown(210, 0.6), crownFar: crown(13, 1.75),
});
