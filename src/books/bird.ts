// The carcará, the real bird, for the pictures of the hero's book. Made in code, like the villains of Asgard, and seen only as an engraving.
// Standing it is 1 m tall, twice the real one, on y = 0 and facing +Z. Black crest, bare orange face, pale neck with fine bars, long yellow legs.
import * as THREE from 'three';
import { ball, dice, feather, limb, melt, skinOver, strand, type Point } from '../missions/bodies/sculpt.ts';

const paint = (color: number, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide, ...more });
const BROWN = paint(0x47423f), CAP = paint(0x141316), PALE = paint(0xf4efe6), PLUMES = paint(0xffffff, { vertexColors: true }), IRIS = paint(0xffc21a, { emissive: 0xffb000, emissiveIntensity: 0.8 }), BEAK = paint(0xdfe4ea), LEG = paint(0xffdc2a, { emissive: 0xffd000, emissiveIntensity: 0.2 }), CLAW = paint(0x111116);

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

  /** Adds a skin with a colour for each point: the plumage is drawn on it, not modelled. */
  const plumage = (to: THREE.Object3D, g: THREE.BufferGeometry, color: (x: number, y: number, z: number) => number) => {
    const p = g.attributes.position, paint = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) c.setHex(color(p.getX(i), p.getY(i), p.getZ(i))).toArray(paint, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(paint, 3));
    return add(to, g, PLUMES);
  };

  // An upright body. The breast is pale, with bars that thicken downwards until all is dark.
  const trunk = melt(0.1, ball([0, 0.5, -0.03], [0.108, 0.135, 0.15]), ball([0, 0.6, 0.055], [0.1, 0.12, 0.105]), limb([0, 0.47, -0.12], [0, 0.42, -0.24], 0.075, 0.035));
  plumage(bird, skinOver(trunk, [-0.2, 0.3, -0.34], [0.2, 0.8, 0.26], 0.009), (x, y, z) => {
    const down = (0.7 - y) / 0.2 + Math.abs(x) * 2.2, scallop = Math.abs(((y * 30 + Math.abs(Math.sin(x * 55)) * 0.45) % 1) - 0.5) * 2;
    return z < 0.02 + Math.abs(x) * 0.25 || down > 1 || scallop < down * 0.95 - 0.1 ? 0x1c1a1c : 0xf4efe6;
  });

  // Neck and head turn together, from the shoulders.
  const neck = joint(bird, 0, 0.66, 0.06), bend = back * 0.45;
  neck.rotation.set(-bend, side * 0.4, 0);
  plumage(neck, skinOver(melt(0.05, ball([0, -0.02, 0], [0.088, 0.09, 0.088]), limb([0, 0.02, 0], [0, 0.15, 0.03], 0.07, 0.05)), [-0.13, -0.14, -0.13], [0.13, 0.24, 0.14], 0.009), (x, y, z) => {
    const scallop = Math.abs((((y + 0.66) * 30 + Math.abs(Math.sin(x * 55)) * 0.45) % 1) - 0.5) * 2;
    return (z < -0.03 && y < 0.07 - z * 0.3) || (y < 0.05 && scallop < 0.3 - y * 5) ? 0x1c1a1c : 0xf4efe6;
  });
  const head = joint(neck, 0, 0.175, 0.035);
  head.rotation.set(-(back - bend), side * 0.6, 0);
  // Flat black cap down to the eye and the nape, pale cheeks, and a bare face around the beak.
  const face = (x: number, y: number, z: number) => (y > 0.026 + z * 0.42 ? 0x141316 : z > 0.042 + Math.abs(y - 0.012) * 0.55 - Math.abs(x) * 0.2 ? 0xff4a12 : 0xf4efe6);
  plumage(head, skinOver(melt(0.035, ball([0, 0.012, -0.012], [0.052, 0.05, 0.074]), limb([0, 0.01, 0.03], [0, 0.006, 0.086], 0.043, 0.029)), [-0.09, -0.08, -0.12], [0.09, 0.1, 0.15], 0.0045), face);
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 1.7, x = Math.sin(a) * 0.042, y = 0.045 - Math.abs(a) * 0.028; add(head, strand([[x, y, -0.035], [x * 1.1, y - 0.004, -0.08], [x * 1.05, y - 0.022 - roll(0, 0.012), -0.112 - roll(0, 0.022)]], [0.014, 0.012, 0], 5, 6, false), CAP); }
  add(head, strand([[0, 0.012, 0.085], [0, 0.017, 0.118], [0, 0.006, 0.15], [0, -0.032, 0.158]], [0.031, 0.027, 0.017, 0], 12, 14).scale(0.72, 1, 1), BEAK);
  const jaw = joint(head, 0, -0.01, 0.07);
  jaw.rotation.x = beak;
  add(jaw, strand([[0, 0, 0], [0, -0.004, 0.045], [0, 0, 0.074]], [0.02, 0.015, 0.003], 8, 6).scale(0.85, 1, 1), BEAK);
  for (const s of [1, -1]) {
    add(head, new THREE.SphereGeometry(0.0125, 16, 12).translate(s * 0.0405, 0.026, 0.036), IRIS);
    add(head, new THREE.SphereGeometry(0.008, 12, 10).translate(s * 0.0475, 0.0265, 0.039), new THREE.MeshBasicMaterial({ color: 0x050508 }));
    add(head, strand([[s * 0.034, 0.046, 0.07], [s * 0.049, 0.043, 0.042], [s * 0.05, 0.036, 0.01]], [0.003, 0.0075, 0.003], 5, 8), CAP); // a stern brow
  }

  // Tail: pale, with a dark band at the end.
  for (let i = -3; i <= 3; i++) {
    const a = i * (0.07 + open * 0.09), along: Point = [Math.sin(a), open ? -0.12 : -0.42, -Math.cos(a)];
    add(bird, feather([i * 0.012, 0.46 - Math.abs(i) * 0.004, -0.2], along, 0.36, 0.034, [0, 1, 0], 1, 6), PALE);
    const end = new THREE.Vector3(...along).normalize().multiplyScalar(0.27);
    add(bird, feather([i * 0.012 + end.x, 0.466 - Math.abs(i) * 0.004 + end.y, -0.2 + end.z], along, 0.1, 0.037, [0, 1, 0], 1, 3), CAP);
  }

  for (const s of [1, -1]) {
    const wing = joint(bird, s * 0.085, 0.63, 0.03);
    if (open) { // Spread: an arm, the long fingers of the hand with their white patch, and the coverts over them.
      const reach = 0.3 + 0.45 * open;
      wing.rotation.z = s * lift;
      add(wing, strand([[0, 0, 0], [s * reach * 0.4, 0.02, 0.07], [s * reach * 0.8, 0.02, 0.03]], [0.05, 0.035, 0.022], 8, 10), BROWN);
      for (let i = 0; i < 11; i++) { const k = i / 10; add(wing, feather([s * reach * 0.8 * k, 0, 0.03], [s * (0.02 + k * 0.2), -0.02, -1], 0.44 - k * 0.03, 0.05, [0, 1, 0], 0.7, 4), BROWN); }
      for (let i = 0; i < 9; i++) {
        const a = 0.2 + (i / 8) * 1.2, along: Point = [s * Math.sin(a), 0.03 + i * 0.012, -Math.cos(a)], root: Point = [s * reach * (0.8 + i * 0.006), 0.004 + i * 0.002, 0.02 + i * 0.003];
        add(wing, feather(root, along, 0.46 + Math.sin((i / 8) * 2.4) * 0.1, 0.036, [0, 1, 0], 0.6, 5), CAP);
        for (const over of [0.012, -0.014]) add(wing, feather([root[0] + along[0] * 0.13, root[1] + over, root[2] + along[2] * 0.13], along, 0.19, 0.031, [0, 1, 0], 1, 3), PALE);
      }
      for (let i = 0; i < 12; i++) { const k = i / 11; add(wing, feather([s * reach * 0.82 * k, 0.03, 0.06], [s * 0.12, 0.02, -1], 0.2, 0.045, [0, 1, 0], 0.8, 3), BROWN); }
    } else { // Folded along the side: a smooth shoulder, two rows of feathers, and the long tips over the tail.
      wing.rotation.set(-0.5, 0, 0);
      add(wing, skinOver(melt(0.06, ball([s * 0.02, -0.03, 0], [0.036, 0.085, 0.085]), ball([s * 0.022, -0.05, -0.1], [0.026, 0.07, 0.11])), [-0.08, -0.16, -0.25], [0.08, 0.1, 0.12], 0.012), BROWN);
      for (let i = 0; i < 5; i++) add(wing, feather([s * (0.02 + i * 0.004), 0.0 - i * 0.024, -0.13], [-s * 0.12, 0.0 - i * 0.03, -1], 0.34 - i * 0.045, 0.03, [s, 0.2, 0], 1, 5), BROWN);
      for (let i = 0; i < 5; i++) add(wing, feather([s * (0.036 + i * 0.002), 0.012 - i * 0.026, -0.06], [-s * 0.05, -0.05 - i * 0.05, -1], 0.17, 0.028, [s, 0.2, 0], 1, 4), BROWN);
    }
    // Leg: feathered thigh, long bare shank, three toes ahead and one behind.
    const leg = joint(bird, s * 0.058, 0.44, -0.01);
    leg.rotation.x = tucked ? 1.45 : -s * stride;
    add(leg, skinOver(limb([0, 0.02, 0], [0, -0.14, 0.015], 0.06, 0.024), [-0.1, -0.22, -0.1], [0.1, 0.12, 0.12], 0.024), BROWN);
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
