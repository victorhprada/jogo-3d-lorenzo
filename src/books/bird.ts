// The carcará, the real bird, for the pictures of the hero's book. Made in code, like the villains of Asgard, and seen only as an engraving.
// Standing it is 1 m tall, twice the real one, on y = 0 and facing +Z. Black crest, bare orange face, pale neck with fine bars, long yellow legs.
import * as THREE from 'three';
import { ball, dice, feather, limb, melt, skinOver, strand, tufts, type Point } from '../missions/bodies/sculpt.ts';

const paint = (color: number, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide, ...more });
const BROWN = paint(0x3a3733), CAP = paint(0x15151a), PALE = paint(0xe9e4da), BARE = paint(0xff6a1c, { emissive: 0xff5a10, emissiveIntensity: 0.25 }), BEAK = paint(0xaab4c2), LEG = paint(0xffdc2a, { emissive: 0xffd000, emissiveIntensity: 0.2 }), CLAW = paint(0x111116);

export interface Pose {
  /** How far the wings are open, 0 folded, and how high they are raised, in radians. */
  open?: number; lift?: number;
  /** Head: back (negative: down), and to its left. */
  back?: number; side?: number; beak?: number;
  /** One leg ahead of the other, in radians; or both drawn up under the tail. */
  stride?: number; tucked?: boolean;
}

export function createBird({ open = 0, lift = 0.2, back = 0, side = 0, beak = 0, stride = 0, tucked = false }: Pose = {}) {
  const bird = new THREE.Group(), roll = dice(21);
  const add = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material) => { const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); return mesh; };
  const joint = (to: THREE.Object3D, ...at: Point) => { const g = new THREE.Group(); g.position.set(...at); to.add(g); return g; };

  // Body, leaning ahead, with the breast paler and barred.
  const trunk = skinOver(melt(0.09, ball([0, 0.52, 0], [0.135, 0.15, 0.22]), ball([0, 0.6, 0.1], [0.12, 0.13, 0.13]), limb([0, 0.48, -0.14], [0, 0.44, -0.28], 0.09, 0.04)), [-0.25, 0.28, -0.4], [0.25, 0.85, 0.35], 0.03);
  add(bird, trunk, BROWN);
  for (const g of tufts(trunk, 2, 0.022, roll, (p, n) => ({ to: new THREE.Vector3(0, -0.6, -1).addScaledVector(n, 0.3), long: p.z > 0.1 && p.y > 0.5 ? 0.07 : 0.09 }))) add(bird, g, BROWN);
  for (const g of tufts(trunk, 2, 0.02, roll, (p, n) => (p.z > 0.12 && p.y > 0.52 ? { to: new THREE.Vector3(0, -1, -0.3).addScaledVector(n, 0.4), long: 0.07 } : null))) add(bird, g, PALE);

  // Neck and head turn together, from the shoulders.
  const neck = joint(bird, 0, 0.66, 0.12), bend = back * 0.4;
  neck.rotation.set(-bend, side * 0.4, 0);
  const column = skinOver(limb([0, -0.04, 0], [0, 0.13, 0.05], 0.09, 0.066), [-0.16, -0.18, -0.16], [0.16, 0.26, 0.2], 0.025);
  add(neck, column, PALE);
  for (const g of tufts(column, 2, 0.016, roll, (p, n) => (p.y < 0.13 ? { to: new THREE.Vector3(0, -1, 0).addScaledVector(n, 0.45), long: 0.055 } : null))) add(neck, g, PALE);
  for (let i = 0; i < 4; i++) add(neck, new THREE.TorusGeometry(0.093 - i * 0.004, 0.0055, 5, 26, Math.PI * 1.2).rotateZ(-Math.PI * 0.1).rotateX(Math.PI / 2 + 0.2).translate(0, -0.03 + i * 0.028, 0.012 + i * 0.008), CAP);
  const head = joint(neck, 0, 0.16, 0.06);
  head.rotation.set(-(back - bend), side * 0.6, 0);
  const skull = melt(0.03, ball([0, 0.035, 0], [0.07, 0.065, 0.085]), ball([0, 0.01, 0.05], [0.05, 0.045, 0.06]));
  add(head, skinOver(skull, [-0.12, -0.08, -0.13], [0.12, 0.14, 0.15], 0.02), PALE);
  // The cap comes down to the eyes, and the crest ends in points behind.
  add(head, skinOver((x, y, z) => Math.max(skull(x, y, z) - 0.005, 0.046 + z * 0.25 - y), [-0.12, -0.08, -0.13], [0.12, 0.14, 0.15], 0.01), CAP);
  for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 2.2; add(head, strand([[Math.sin(a) * 0.055, 0.065, -0.045], [Math.sin(a) * 0.068, 0.062 - Math.abs(a) * 0.012, -0.1], [Math.sin(a) * 0.07, 0.05 + roll(-0.012, 0.02) - Math.abs(a) * 0.02, -0.15 - roll(0, 0.03)]], [0.022, 0.018, 0], 5, 6, false), CAP); }
  // Bare face, from the eyes to the beak; then a deep hooked beak.
  add(head, skinOver(melt(0.02, ball([0, 0.018, 0.06], [0.058, 0.044, 0.05]), limb([0, 0.02, 0.07], [0, 0.018, 0.115], 0.04, 0.03)), [-0.1, -0.06, -0.02], [0.1, 0.1, 0.18], 0.014), BARE);
  add(head, strand([[0, 0.022, 0.105], [0, 0.026, 0.145], [0, 0.01, 0.18], [0, -0.03, 0.188]], [0.031, 0.029, 0.018, 0], 9, 12), BEAK);
  const jaw = joint(head, 0, 0.0, 0.08);
  jaw.rotation.x = beak;
  add(jaw, strand([[0, 0, 0], [0, -0.004, 0.05], [0, -0.004, 0.085]], [0.022, 0.017, 0.004], 7, 6), BEAK);
  for (const s of [1, -1]) {
    add(head, new THREE.SphereGeometry(0.0165, 16, 12).translate(s * 0.054, 0.043, 0.056), paint(0xffc21a, { emissive: 0xffb000, emissiveIntensity: 0.8 }));
    add(head, new THREE.SphereGeometry(0.0105, 12, 10).translate(s * 0.0635, 0.044, 0.0605), new THREE.MeshBasicMaterial({ color: 0x050508 }));
    add(head, new THREE.SphereGeometry(0.0035, 8, 6).translate(s * 0.071, 0.05, 0.0655), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6, 6) }));
    add(head, strand([[s * 0.05, 0.068, 0.085], [s * 0.066, 0.066, 0.05], [s * 0.062, 0.062, 0.01]], [0.004, 0.01, 0.004], 5, 8), CAP); // a stern brow
  }

  // Tail: pale, with a dark band at the end.
  for (let i = -3; i <= 3; i++) {
    const a = i * (0.07 + open * 0.09), along: Point = [Math.sin(a), open ? -0.12 : -0.42, -Math.cos(a)];
    add(bird, feather([i * 0.012, 0.46 - Math.abs(i) * 0.004, -0.2], along, 0.36, 0.034, [0, 1, 0], 1, 6), PALE);
    const end = new THREE.Vector3(...along).normalize().multiplyScalar(0.27);
    add(bird, feather([i * 0.012 + end.x, 0.466 - Math.abs(i) * 0.004 + end.y, -0.2 + end.z], along, 0.1, 0.037, [0, 1, 0], 1, 3), CAP);
  }

  for (const s of [1, -1]) {
    const wing = joint(bird, s * 0.1, 0.63, 0.07);
    if (open) { // Spread: an arm, the long fingers of the hand with their white patch, and the coverts over them.
      const reach = 0.3 + 0.45 * open;
      wing.rotation.z = s * lift;
      add(wing, strand([[0, 0, 0], [s * reach * 0.4, 0.02, 0.07], [s * reach * 0.8, 0.02, 0.03]], [0.05, 0.035, 0.022], 8, 10), BROWN);
      for (let i = 0; i < 11; i++) { const k = i / 10; add(wing, feather([s * reach * 0.8 * k, 0, 0.03], [s * (0.02 + k * 0.2), -0.02, -1], 0.33 - k * 0.02, 0.046, [0, 1, 0], 0.7, 4), BROWN); }
      for (let i = 0; i < 9; i++) {
        const a = 0.2 + (i / 8) * 1.2, along: Point = [s * Math.sin(a), 0.03 + i * 0.012, -Math.cos(a)], root: Point = [s * reach * (0.8 + i * 0.006), 0.004 + i * 0.002, 0.02 + i * 0.003];
        add(wing, feather(root, along, 0.4 + Math.sin((i / 8) * 2.4) * 0.1, 0.036, [0, 1, 0], 0.6, 5), CAP);
        for (const over of [0.012, -0.014]) add(wing, feather([root[0] + along[0] * 0.13, root[1] + over, root[2] + along[2] * 0.13], along, 0.19, 0.031, [0, 1, 0], 1, 3), PALE);
      }
      for (let i = 0; i < 12; i++) { const k = i / 11; add(wing, feather([s * reach * 0.82 * k, 0.03, 0.06], [s * 0.12, 0.02, -1], 0.17, 0.045, [0, 1, 0], 0.8, 3), BROWN); }
    } else { // Folded along the side, in rows, the long tips crossing over the tail.
      for (const [row, count, long, y] of [[0, 5, 0.52, 0.0], [1, 6, 0.36, 0.025], [2, 6, 0.22, 0.04]] as const) for (let i = 0; i < count; i++) {
        const k = i / (count - 1);
        add(wing, feather([s * (0.035 + row * 0.014), y - k * 0.17, 0.05 - row * 0.02 - k * 0.03], [-s * (0.09 + row * 0.02), -0.34 + k * 0.16, -1], long * (1 - k * 0.22), 0.042, [s, 0.35, 0], 0.7, 5), row ? BROWN : CAP);
      }
      add(wing, new THREE.SphereGeometry(0.075, 14, 10).scale(0.55, 1.1, 1).translate(s * 0.02, -0.05, 0.03), BROWN);
    }
    // Leg: feathered thigh, long bare shank, three toes ahead and one behind.
    const leg = joint(bird, s * 0.07, 0.44, 0.02);
    leg.rotation.x = tucked ? 1.45 : -s * stride;
    add(leg, skinOver(limb([0, 0.02, 0], [0, -0.14, 0.015], 0.068, 0.03), [-0.1, -0.22, -0.1], [0.1, 0.12, 0.12], 0.024), BROWN);
    const shank = joint(leg, 0, -0.15, 0.015);
    shank.rotation.x = tucked ? 0.1 : s * stride > 0 ? 0 : -s * stride * 0.5;
    add(shank, strand([[0, 0.02, 0], [0, -0.13, -0.012], [0, -0.272, 0]], [0.019, 0.0135, 0.017], 8, 8), LEG);
    const foot = joint(shank, 0, -0.275, 0);
    foot.rotation.x = tucked ? 0.7 : -(leg.rotation.x + shank.rotation.x);
    for (const [a, long] of [[0, 0.115], [0.55, 0.09], [-0.55, 0.09], [Math.PI, 0.06]]) {
      const x = Math.sin(a), z = Math.cos(a);
      add(foot, strand([[0, 0.006, 0], [x * long * 0.5, 0.012, z * long * 0.5], [x * long, -0.003, z * long]], [0.015, 0.012, 0.009], 6, 6), LEG);
      add(foot, strand([[x * long, 0, z * long], [x * (long + 0.022), 0.004, z * (long + 0.022)], [x * (long + 0.038), -0.013, z * (long + 0.038)]], [0.008, 0.006, 0], 5, 4, false), CLAW);
    }
  }
  return bird;
}
