// Thrym, king of the frost giants, made in code until his sculpted model is ready. Then his file goes to public/modelos/thrym.glb,
// with these same parts and materials, and he leaves HAND_MADE in villain-body.ts.
// 2 m tall without the crown, as heavy as Ferrugem and with the same joints, so that he shares his poses.
import * as THREE from 'three';
import { ball, carve, crystal, dice, facets, floorAt, limb, melt, mirrored, skinOver, strand, type Point } from './sculpt.ts';

type Look = [name: string, color: number, rough: number, metal: number, glow?: number];
const LOOKS = {
  pele: ['pele', 0x4d7090, 0.62, 0], gelo: ['gelo', 0x7cc4ea, 0.16, 0.05], barba: ['barba', 0x9fc9e4, 0.4, 0], pelo: ['pelo', 0x6e6660, 0.95, 0],
  presa: ['presa', 0xe8dcc0, 0.4, 0], couro: ['couro', 0x3d2a20, 0.8, 0], ouro: ['ouro', 0xe0a030, 0.3, 0.95], flor: ['flor', 0xf08fb4, 0.7, 0], olho: ['olho', 0x4fd8ff, 0.3, 0, 5], racha: ['racha', 0x59e4ff, 0.3, 0, 4],
} satisfies Record<string, Look>;
type Stuff = keyof typeof LOOKS;
type Piece = [stuff: Stuff, geometry: THREE.BufferGeometry];

/** Where each part turns, as in Ferrugem. */
const JOINTS: Record<string, Point> = {
  quadril: [0, 0.82, 0], tronco: [0, 0.95, 0], cabeca: [0, 1.6, 0.26], racha: [0, 0.95, 0],
  'braco-e': [0.64, 1.52, 0.02], 'antebraco-e': [0.84, 1.04, 0.03], 'coxa-e': [0.25, 0.78, 0], 'canela-e': [0.33, 0.42, 0.04],
};

export function buildThrym() {
  const model = new THREE.Group(), roll = dice(7);
  const materials = Object.fromEntries(Object.entries(LOOKS as Record<string, Look>).map(([key, [name, color, roughness, metalness, glow = 0]]) =>
    [key, Object.assign(new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive: glow ? color : 0, emissiveIntensity: glow }), { name: `Thrym-${name}` })])) as Record<Stuff, THREE.MeshStandardMaterial>;

  function part(name: string, pieces: Piece[]) {
    const joint = new THREE.Group(), right = name.endsWith('-d'), [x, y, z] = JOINTS[right ? name.replace('-d', '-e') : name];
    joint.name = `Thrym-${name}`;
    joint.position.set(right ? -x : x, y, z);
    for (const [stuff, geometry] of pieces) {
      const { color } = materials[stuff], shade = geometry.getAttribute('shade'), n = geometry.attributes.position.count, paint = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) color.clone().multiplyScalar(shade ? shade.getX(i) : 1).toArray(paint, i * 3);
      geometry.setAttribute('color', new THREE.BufferAttribute(paint, 3));
      geometry.translate(-joint.position.x, -y, -z);
      joint.add(new THREE.Mesh(geometry, materials[stuff]));
    }
    model.add(joint);
  }
  const other = (pieces: Piece[]): Piece[] => pieces.map(([stuff, geometry]) => [stuff, mirrored(geometry)]);
  const ice = (...from: Parameters<typeof crystal>): Piece[] => crystal(...from).map((g) => ['gelo', g]);
  /** Rows of locks hanging from an oval, the upper ones over the lower ones. */
  function fur(centre: Point, rx: number, rz: number, rows: number, count: number, long: number, thick: number, flare: number, drop: number): Piece[] {
    const locks: Piece[] = [];
    for (let row = 0; row < rows; row++) for (let i = 0; i < count; i++) {
      const a = ((i + (row % 2) / 2 + roll(-0.2, 0.2)) / count) * Math.PI * 2, u = Math.sin(a), v = Math.cos(a), l = long * roll(0.8, 1.2), wide = 1 - row * 0.07;
      const x = centre[0] + u * rx * wide, y = centre[1] + row * drop, z = centre[2] + v * rz * wide;
      const lock = strand([[x, y, z], [x + u * l * flare, y - l * 0.35, z + v * l * flare], [x + u * l * flare * 0.9, y - l, z + v * l * flare * 0.9]], [thick * 0.8, thick, 0], 4, 2, false);
      const { count: n } = lock.attributes.position;
      // Dark at the root, light at the tip.
      lock.setAttribute('shade', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, k) => 0.55 + 0.65 * Math.min(1, Math.floor(k / 4) / 2) + roll(-0.05, 0.05)), 1));
      locks.push(['pelo', lock]);
    }
    return locks;
  }
  const ring = (centre: Point, r: number, thick: number, tilt = 0, squash = 1): Piece => ['ouro', bare(new THREE.TorusGeometry(r, thick, 4, 14).rotateX(Math.PI / 2 + tilt).scale(1, 1, squash).translate(...centre))];
  function bare(g: THREE.BufferGeometry) { g.deleteAttribute('uv'); return g; }

  // --- Hips: a kilt of pelts under a belt, and the stolen horn at the side. ---
  part('quadril', [
    ['couro', skinOver(ball([0, 0.86, 0], [0.42, 0.2, 0.33]), [-0.5, 0.6, -0.4], [0.5, 1.1, 0.4], 0.13)],
    ...fur([0, 0.85, 0.01], 0.42, 0.34, 2, 17, 0.24, 0.055, 0.22, 0.05),
    ['couro', bare(new THREE.TorusGeometry(0.43, 0.055, 5, 18).rotateX(Math.PI / 2).scale(1, 1.1, 0.83).translate(0, 0.93, 0.01))],
    ['ouro', facets(new THREE.CylinderGeometry(0.13, 0.15, 0.07, 8).rotateX(Math.PI / 2).translate(0, 0.93, 0.4))],
    ['gelo', facets(new THREE.OctahedronGeometry(0.07).scale(1, 1, 0.6).translate(0, 0.93, 0.45))],
    // Gjallarhorn
    ['barba', strand([[-0.3, 0.98, 0.42], [-0.42, 0.8, 0.44], [-0.6, 0.76, 0.34], [-0.7, 0.92, 0.22]], [0.025, 0.045, 0.075, 0.11], 8, 8)],
    ['ouro', strand([[-0.69, 0.9, 0.23], [-0.72, 0.97, 0.2]], [0.122, 0.135], 10, 2)],
    ['ouro', strand([[-0.42, 0.81, 0.435], [-0.46, 0.785, 0.425]], [0.062, 0.066], 9, 2)],
    ['ouro', strand([[-0.28, 1.02, 0.41], [-0.305, 0.97, 0.42]], [0.034, 0.03], 8, 2)],
  ]);

  // --- Trunk: belly, chest and a hunched back, with a breastplate of ice. ---
  const trunk = melt(0.14, ball([0, 1.14, 0.06], [0.47, 0.34, 0.4]), ball([0, 1.52, 0], [0.58, 0.38, 0.38]), ball([0, 1.76, -0.16], [0.46, 0.27, 0.32]), ball([0.24, 1.6, 0.22], [0.24, 0.17, 0.17]), ball([-0.24, 1.6, 0.22], [0.24, 0.17, 0.17]));
  /** Where the skin of the trunk is, seen from the front. */
  const front = (x: number, y: number) => { let z = 0.7; for (let k = 0; k < 40 && trunk(x, y, z) > 0.002; k++) z -= Math.max(0.002, trunk(x, y, z) * 0.8); return z; };
  // Shards of ice frozen side by side, in the shape of a shield: wide at the chest, a point at the belt.
  const plates: THREE.BufferGeometry[] = [], WIDE = [0.4, 0.41, 0.35, 0.25, 0.1], TALL = [1.68, 1.5, 1.33, 1.16, 1.0], COLUMNS = 4;
  const knots = TALL.map((y, row) => Array.from({ length: COLUMNS + 1 }, (_, i): [number, number] => {
    const u = (i / COLUMNS) * 2 - 1, inner = i % COLUMNS ? 0.035 : 0.012;
    return [u * WIDE[row] + roll(-inner, inner), y - (1 - Math.abs(u)) * 0.09 + roll(-0.03, 0.03)];
  }));
  for (let row = 0; row < TALL.length - 1; row++) for (let i = 0; i < COLUMNS; i++) {
    const corners = [knots[row][i], knots[row][i + 1], knots[row + 1][i + 1], knots[row + 1][i]], mx = corners.reduce((n, c) => n + c[0], 0) / 4, my = corners.reduce((n, c) => n + c[1], 0) / 4;
    const rim = corners.map(([x, y]) => { const u = mx + (x - mx) * 0.93, v = my + (y - my) * 0.93; return new THREE.Vector3(u * 1.03, v, front(u, v) + 0.035); });
    const root = corners.map(([x, y]) => new THREE.Vector3(x * 0.97, y, front(x, y) - 0.05)), peak = new THREE.Vector3(mx * 1.05 + roll(-0.03, 0.03), my + roll(-0.02, 0.04), front(mx, my) + roll(0.075, 0.12));
    const triangles = rim.flatMap((a, k) => { const n = (k + 1) % 4; return [a, peak, rim[n], root[k], a, rim[n], root[k], rim[n], root[n]]; });
    plates.push(facets(new THREE.BufferGeometry().setFromPoints(triangles)));
  }
  part('tronco', [
    ['pele', skinOver(trunk, [-0.75, 0.75, -0.6], [0.75, 2.15, 0.6], 0.098)],
    ...plates.map((g): Piece => ['gelo', g]),
    ...fur([0, 1.8, -0.06], 0.6, 0.42, 3, 18, 0.34, 0.075, 0.42, 0.075),
    // Ice that has grown out of his back over the centuries.
    ...ice([0.16, 1.85, -0.36], [0.35, 0.75, -0.7], 0.42, 0.085, 0.3), ...ice([-0.12, 1.88, -0.36], [-0.25, 0.95, -0.55], 0.5, 0.1), ...ice([-0.32, 1.72, -0.36], [-0.7, 0.5, -0.7], 0.32, 0.07, 0.6), ...ice([0.03, 1.62, -0.46], [0.05, 0.35, -1], 0.34, 0.08, 0.2),
  ]);

  // --- The crack: it only shows, and glows, while the ice is open. ---
  const solid = new THREE.Group();
  for (const g of plates) solid.add(new THREE.Mesh(g.clone(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
  // The plates have moved with their part.
  solid.position.set(...JOINTS.tronco);
  solid.updateMatrixWorld(true);
  const eye = new THREE.Raycaster(), over = (x: number, y: number): Point => {
    eye.set(new THREE.Vector3(x, y, 2), new THREE.Vector3(0, 0, -1));
    return [x, y, (eye.intersectObject(solid)[0]?.point.z ?? 0.4) + 0.012];
  };
  const crack = (points: [number, number][], thick: number): Piece => ['racha', strand(points.flatMap(([x, y], i) => {
    const next = points[i + 1];
    return next ? [over(x, y), over((x + next[0]) / 2, (y + next[1]) / 2)] : [over(x, y)];
  }), [thick * 0.4, thick, thick * 0.8, 0], 4, points.length * 2, false)];
  part('racha', [
    crack([[0.03, 1.55], [-0.05, 1.45], [0.05, 1.36], [-0.03, 1.27], [0.04, 1.17]], 0.036),
    crack([[-0.05, 1.45], [-0.15, 1.5], [-0.2, 1.42], [-0.32, 1.48]], 0.024), crack([[0.05, 1.36], [0.14, 1.41], [0.2, 1.33], [0.31, 1.37]], 0.024),
    crack([[-0.03, 1.27], [-0.12, 1.24], [-0.18, 1.16], [-0.26, 1.2]], 0.02), crack([[0.02, 1.5], [0.12, 1.56], [0.17, 1.52], [0.25, 1.6]], 0.02), crack([[0.04, 1.2], [0.12, 1.19], [0.2, 1.13]], 0.018),
  ]);

  // --- Head: heavy brow, big nose, a beard of ice and a crown still dressed for the wedding. ---
  const face = carve(0.05, melt(0.07,
    ball([0, 1.82, 0.36], [0.19, 0.22, 0.2]), ball([0, 1.7, 0.42], [0.165, 0.12, 0.16]), limb([0.02, 1.85, 0.56], [0.17, 1.915, 0.47], 0.05, 0.04), limb([-0.02, 1.85, 0.56], [-0.17, 1.915, 0.47], 0.05, 0.04), ball([0, 1.785, 0.6], [0.06, 0.072, 0.07]),
    ball([0.11, 1.76, 0.5], [0.065, 0.055, 0.06]), ball([-0.11, 1.76, 0.5], [0.065, 0.055, 0.06]), limb([0.17, 1.8, 0.36], [0.3, 1.87, 0.28], 0.045, 0.012), limb([-0.17, 1.8, 0.36], [-0.3, 1.87, 0.28], 0.045, 0.012)),
    melt(0.01, limb([0.05, 1.808, 0.58], [0.12, 1.84, 0.55], 0.028), limb([-0.05, 1.808, 0.58], [-0.12, 1.84, 0.55], 0.028)));
  const beard: Piece[] = [];
  for (let i = 0; i < 13; i++) { // from ear to ear, longest in the middle
    const a = (i / 12 - 0.5) * 2, x = a * 0.17, z = 0.56 - a * a * 0.17, long = 0.24 - Math.abs(a) * 0.08 + roll(-0.02, 0.03);
    beard.push(['barba', strand([[x, 1.7, z], [x * 1.2, 1.7 - long * 0.5, z + 0.05], [x * 1.05 + roll(-0.02, 0.02), 1.7 - long, z + 0.035]], [0.034, 0.04, 0], 5, 3, false)]);
  }
  for (const s of [1, -1]) {
    beard.push(['barba', strand([[s * 0.01, 1.735, 0.63], [s * 0.09, 1.72, 0.61], [s * 0.17, 1.63, 0.57], [s * 0.21, 1.52, 0.56]], [0.02, 0.03, 0.024, 0], 5, 5, false)]); // moustache
    beard.push(['barba', strand([[s * 0.15, 1.66, 0.5], [s * 0.21, 1.54, 0.55], [s * 0.22, 1.42, 0.55], [s * 0.24, 1.3, 0.54]], [0.04, 0.045, 0.04, 0], 5, 6, false)]); // braids
    beard.push(['presa', strand([[s * 0.075, 1.69, 0.575], [s * 0.1, 1.735, 0.625], [s * 0.095, 1.8, 0.635]], [0.022, 0.02, 0], 5, 4, false)]); // tusks
    beard.push(ring([s * 0.22, 1.46, 0.55], 0.046, 0.016), ring([s * 0.225, 1.38, 0.55], 0.038, 0.014));
  }
  const crown: Piece[] = [['ouro', bare(new THREE.CylinderGeometry(0.212, 0.2, 0.075, 16, 1, true).scale(1, 1, 1.06).translate(0, 1.945, 0.36))], ['ouro', bare(new THREE.TorusGeometry(0.21, 0.014, 4, 16).rotateX(Math.PI / 2).scale(1, 1, 1.06).translate(0, 1.98, 0.36))], ring([0, 1.91, 0.36], 0.203, 0.014, 0, 1.06)];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, u = Math.sin(a), v = Math.cos(a), tall = i ? (i % 2 ? 0.17 : 0.25) : 0.31;
    crown.push(...ice([u * 0.185, 1.95, 0.36 + v * 0.195], [u * 0.28, 1, v * 0.28], tall, 0.042, a));
  }
  for (const a of [0.62, -0.62, 1.4, -1.4]) { // flowers for a bride who never came
    const x = Math.sin(a) * 0.215, z = 0.36 + Math.cos(a) * 0.228, out = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
    for (let k = 0; k < 5; k++) crown.push(['flor', facets(new THREE.OctahedronGeometry(0.024).scale(1, 1.25, 0.45).translate(0, 0.027, 0).rotateZ((k / 5) * Math.PI * 2).applyQuaternion(out).translate(x, 1.945, z))]);
    crown.push(['ouro', facets(new THREE.OctahedronGeometry(0.016).translate(x * 1.04, 1.945, z + Math.cos(a) * 0.012))]);
  }
  part('cabeca', [
    ['pele', skinOver(face, [-0.36, 1.5, 0.1], [0.36, 2.1, 0.72], 0.045)],
    ...[1, -1].map((s): Piece => ['olho', bare(new THREE.OctahedronGeometry(0.03, 1).scale(1.35, 0.55, 0.7).rotateZ(s * 0.42).translate(s * 0.08, 1.822, 0.543)) ]).map(([stuff, g]): Piece => [stuff, facets(g)]),
    ...beard, ...crown,
  ]);

  // --- Arms: long, with fists like boulders. The right shoulder is ice, the left one fur. ---
  const upper = (): Piece[] => [['pele', skinOver(melt(0.1, ball([0.72, 1.58, 0], [0.25, 0.23, 0.23]), limb([0.7, 1.5, 0], [0.84, 1.06, 0.03], 0.18, 0.13), ball([0.8, 1.3, 0.09], [0.13, 0.17, 0.11])), [0.36, 0.86, -0.32], [1.1, 1.9, 0.34], 0.092)]];
  const fist = floorAt(0.02, melt(0.035, limb([0.84, 1.04, 0.03], [0.89, 0.46, 0.07], 0.125, 0.155), ball([0.8, 0.86, 0.02], [0.16, 0.2, 0.15]), ball([0.88, 0.26, 0.1], [0.14, 0.17, 0.17])));
  // Four curled fingers and a thumb, apart from the fist so that they stay crisp.
  const fingers = (): Piece[] => [...[0, 1, 2, 3].map((i): Piece => { const z = -0.035 + i * 0.088, r = 0.054 - Math.abs(i - 1.4) * 0.004; return ['pele', strand([[0.98, 0.3, z], [1.04, 0.2, z], [1.0, 0.085, z], [0.87, 0.075, z]], [r * 0.8, r, r, r * 0.8], 6, 6)]; }), ['pele', strand([[0.79, 0.32, 0.2], [0.82, 0.24, 0.3], [0.93, 0.17, 0.32]], [0.05, 0.056, 0.042], 6, 4)]];
  const lower = (): Piece[] => [
    ['pele', skinOver(fist, [0.56, -0.04, -0.2], [1.14, 1.26, 0.42], 0.075)],
    ...fingers(),
    ['couro', skinOver(limb([0.862, 0.76, 0.045], [0.885, 0.5, 0.065], 0.19, 0.2), [0.6, 0.25, -0.2], [1.15, 1, 0.36], 0.12)],
    ring([0.857, 0.78, 0.04], 0.188, 0.024, 0.05), ring([0.887, 0.47, 0.068], 0.195, 0.026, 0.05),
    ...ice([1.0, 0.72, 0.03], [0.85, 0.65, -0.1], 0.26, 0.06), ...ice([1.02, 0.58, 0.09], [0.95, 0.4, 0.2], 0.2, 0.05, 0.4), ...ice([0.99, 0.62, -0.05], [0.8, 0.4, -0.55], 0.18, 0.045, 0.2),
  ];
  part('braco-e', [...upper(), ...fur([0.72, 1.7, 0], 0.2, 0.2, 2, 11, 0.27, 0.065, 0.5, 0.07)]);
  part('braco-d', [...other(upper()), ...ice([-0.74, 1.66, 0.02], [-0.45, 1, 0], 0.5, 0.115), ...ice([-0.85, 1.6, 0.1], [-0.9, 0.7, 0.3], 0.36, 0.09, 0.4), ...ice([-0.83, 1.6, -0.12], [-0.8, 0.7, -0.6], 0.34, 0.08, 0.2), ...ice([-0.68, 1.64, 0.17], [-0.25, 0.8, 0.75], 0.27, 0.07, 0.5), ...ice([-0.92, 1.5, 0], [-1, 0.2, 0], 0.24, 0.07)]);
  part('antebraco-e', lower());
  part('antebraco-d', other(lower()));

  // --- Legs: short and thick, in boots of pelt. ---
  const thigh = (): Piece[] => [['pele', skinOver(limb([0.25, 0.74, 0], [0.32, 0.44, 0.04], 0.175, 0.15), [0, 0.2, -0.25], [0.56, 1, 0.28], 0.1)]];
  const shin = (): Piece[] => [
    ['couro', skinOver(floorAt(0.012, melt(0.08, limb([0.33, 0.42, 0.03], [0.34, 0.16, 0.03], 0.145, 0.15), ball([0.35, 0.08, 0.15], [0.165, 0.12, 0.28]))), [0.1, -0.06, -0.24], [0.6, 0.64, 0.54], 0.082)],
    ...fur([0.33, 0.47, 0.03], 0.15, 0.15, 1, 11, 0.2, 0.055, 0.32, 0),
    ...ice([0.3, 0.11, 0.38], [-0.1, 0.35, 1], 0.13, 0.036), ...ice([0.4, 0.11, 0.37], [0.2, 0.35, 1], 0.12, 0.034, 0.4),
  ];
  part('coxa-e', thigh());
  part('coxa-d', other(thigh()));
  part('canela-e', shin());
  part('canela-d', other(shin()));
  return model;
}
