// Matinta Perera, made in code like thrym.ts until her sculpted model is ready. In the legend of the Amazon, an old woman who turns into a night bird and whistles over the roofs until somebody promises her coffee.
// Two bodies in one model: the old woman, 1.6 m tall, and `coruja`, the owl with her scarf and glasses, which the game shows instead of her in the air. The coffee that waits for her on the roofs is a model of its own: buildCoffee.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, feather, hoop, limb, melt, mirrored, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xa9694a, 0.6, 0], blusa: [0xe8d9b8, 0.8, 0], saia: [0x7a2f5c, 0.85, 0], avental: [0xf0e6cf, 0.8, 0], lenco: [0xd8322b, 0.7, 0], xale: [0x6b4a34, 0.75, 0], clara: [0xe9d7b4, 0.75, 0],
  cabelo: [0xd9d6d0, 0.55, 0], ouro: [0xe0a93a, 0.25, 0.95], olho: [0xfbf6e6, 0.12, 0], pupila: [0x1a120e, 0.08, 0], brasa: [0xffb52e, 0.2, 0, 1.5], bico: [0x3a2b24, 0.35, 0], chinelo: [0x2f7fa8, 0.6, 0],
  esmalte: [0xf4f4ee, 0.2, 0], azul: [0x1f56a8, 0.25, 0], cafe: [0x2a1208, 0.1, 0], inox: [0xc7ccd1, 0.25, 0.9], bolo: [0xe2a93c, 0.8, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.8, 0], saia: [0, 0.8, 0], tronco: [0, 0.84, 0], cabeca: [0, 1.27, 0.11], 'braco-e': [0.2, 1.17, 0.03], 'antebraco-e': [0.29, 0.92, 0.06],
  coruja: [0, 0.8, 0], mascara: [0, 1.36, 0.06], 'voo-e': [0.3, 1.24, -0.06], 'pluma-e': [0.98, 1.42, -0.12],
};

const gem = (r: number, scale: Point, at: Point) => bare(new THREE.SphereGeometry(r, 8, 5).rotateX(Math.PI / 2)).scale(...scale).translate(...at);
const tube = (r0: number, r1: number, tall: number, at: Point, sides = 10) => bare(new THREE.CylinderGeometry(r1, r0, tall, sides).translate(at[0], at[1] + tall / 2, at[2]));

export function buildMatinta() {
  const { model, part, other } = assemble('Matinta', LOOKS, JOINTS), roll = dice(47);
  /** Rows of feathers around a body, like tiles on a roof. */
  function ruff(stuff: Piece[0], rows: number, count: number, at: (row: number, a: number) => Point, long: number, wide: number, flare: number, skip: (a: number, row: number) => boolean = () => false): Piece[] {
    const out: Piece[] = [];
    for (let row = 0; row < rows; row++) for (let i = 0; i < count; i++) {
      const a = ((i + row / 2) / count) * Math.PI * 2 - Math.PI;
      if (skip(a, row)) continue;
      const u = Math.sin(a), v = Math.cos(a);
      out.push([stuff, feather(at(row, a), [u * flare + roll(-0.08, 0.08), -1, v * flare], long * roll(0.88, 1.14), wide, [u, 0.35, v], 0.4, 2)]);
    }
    return out;
  }

  // --- The old woman. Her hips are inside the owl too, so that they need no hiding. ---
  part('quadril', [['saia', skinOver(ball([0, 0.82, 0], [0.17, 0.12, 0.14]), [-0.26, 0.64, -0.22], [0.26, 1.0, 0.22], 0.07)]]);
  const hem = (u: number, v: number, off = 0): Point => { const a = u * Math.PI * 2, fold = Math.sin(a * 9) * 0.02 * v, r = 0.17 + 0.17 * v ** 0.8 + fold + off; return [Math.sin(a) * r, 0.9 - v * 0.82, Math.cos(a) * r * 0.88]; };
  part('saia', [
    ['saia', sheet((u, v) => hem(u, v), 36, 4, -0.012)],
    ['clara', sheet((u, v) => hem(u, 0.93 + v * 0.06, 0.012), 36, 1, -0.01)],
    ['avental', sheet((u, v) => { const t = (u - 0.5) * (0.16 + 0.05 * v), [x, y, z] = hem((t + 1) % 1, v * 0.8, 0.022); return [x, y, z]; }, 6, 4, -0.008)],
    ['chinelo', gem(0.075, [0.85, 0.5, 1.5], [0.1, 0.04, 0.25])], ['chinelo', gem(0.075, [0.85, 0.5, 1.5], [-0.1, 0.04, 0.25])],
    ['pele', gem(0.05, [0.85, 0.7, 1.2], [0.1, 0.07, 0.2])], ['pele', gem(0.05, [0.85, 0.7, 1.2], [-0.1, 0.07, 0.2])],
  ]);

  const trunk = melt(0.1, ball([0, 1.0, 0], [0.19, 0.2, 0.15]), ball([0, 1.15, -0.03], [0.2, 0.13, 0.16]), limb([0, 1.18, 0.02], [0, 1.32, 0.1], 0.07, 0.055));
  part('tronco', [
    ['blusa', skinOver(trunk, [-0.32, 0.72, -0.28], [0.32, 1.42, 0.26], 0.078)],
    // The shawl: feathers over the shoulders and down the back, open in front.
    ...ruff('xale', 3, 15, (row, a) => [Math.sin(a) * (0.255 - row * 0.06), 1.09 + row * 0.075, -0.01 + Math.cos(a) * (0.21 - row * 0.04)], 0.3, 0.08, 0.42, (a, row) => Math.abs(a) < 0.62 - row * 0.1),
    ['ouro', gem(0.032, [1, 1, 0.5], [0, 1.16, 0.165])], ['brasa', gem(0.018, [1, 1, 0.6], [0, 1.16, 0.178])],
  ]);

  /** The scarf, knotted under the chin: a hood over the head with a point at the back. y, z: the middle of the head. */
  const scarf = (y: number, z: number, r: number, open: number): Piece[] => [
    ['lenco', sheet((u, v) => { // its edges come down over the cheeks and close under the chin
      const side = Math.abs(u - 0.5) * 2, a = Math.sign(u - 0.5) * side * (Math.PI - open * (0.72 - Math.max(0, v - 0.6) * 0.9)), t = 0.04 + v * (2.02 + side ** 3 * 0.42), k = r * (1 + Math.max(0, v - 0.75) * (1 - side) * 0.5);
      return [Math.sin(a + Math.PI) * Math.sin(t) * k, y + Math.cos(t) * k, z + Math.cos(a + Math.PI) * Math.sin(t) * k];
    }, 18, 7, -r * 0.05)],
    ['lenco', sheet((u, v) => [(u - 0.5) * r * 1.5 * (1 - v), y - r * (0.35 + v * 1.1), z - r * (1.02 + v * 0.12)], 2, 2, r * 0.05)], // the loose point behind
  ];
  const Y = 1.42, Z = 0.13, face = melt(0.035, ball([0, Y, Z], [0.118, 0.13, 0.12]), ball([0, Y - 0.085, Z + 0.075], [0.055, 0.045, 0.05]), ball([0.062, Y - 0.03, Z + 0.075], [0.045, 0.04, 0.04]), ball([-0.062, Y - 0.03, Z + 0.075], [0.045, 0.04, 0.04]),
    limb([0, Y + 0.02, Z + 0.12], [0, Y - 0.025, Z + 0.185], 0.018, 0.026), limb([0, 1.28, 0.1], [0, 1.36, 0.12], 0.055));
  /** Round glasses, on both of her. */
  const glasses = (y: number, z: number, apart: number, r: number): Piece[] => [
    ...[1, -1].map((s): Piece => ['ouro', bare(new THREE.TorusGeometry(r, r * 0.11, 4, 12).rotateY(s * 0.2).translate(s * apart, y, z))]),
    ['ouro', strand([[-apart + r * 0.95, y, z + r * 0.2], [0, y + r * 0.25, z + r * 0.35], [apart - r * 0.95, y, z + r * 0.2]], [r * 0.11, r * 0.11], 4, 4)],
  ];
  part('cabeca', [
    ['pele', skinOver(face, [-0.2, 1.2, -0.06], [0.2, 1.62, 0.4], 0.035)],
    ['pupila', strand([[-0.06, Y - 0.052, Z + 0.114], [-0.03, Y - 0.073, Z + 0.134], [0.03, Y - 0.073, Z + 0.134], [0.06, Y - 0.052, Z + 0.114]], [0.002, 0.006, 0.006, 0.002], 3, 5)], // a smile that knows something
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem(0.026, [1.05, 0.85, 0.7], [s * 0.05, Y + 0.022, Z + 0.105])], ['pupila', gem(0.0135, [1, 1.1, 0.6], [s * 0.047, Y + 0.02, Z + 0.123])],
      ['cabelo', strand([[s * 0.02, Y + 0.075, Z + 0.112], [s * 0.055, Y + 0.082, Z + 0.105], [s * 0.09, Y + 0.058, Z + 0.075]], [0.008, 0.01, 0.003], 4, 4)],
      ...[0, 1].map((i): Piece => ['cabelo', strand([[s * 0.01, Y + 0.115 - i * 0.004, Z + 0.075], [s * (0.05 + i * 0.02), Y + 0.1 - i * 0.012, Z + 0.09 - i * 0.008], [s * (0.1 + i * 0.006), Y + 0.03 - i * 0.02, Z + 0.07 - i * 0.012]], [0.018, 0.021, 0.006], 5, 4)]),
      ['ouro', hoop([s * 0.122, Y - 0.075, Z + 0.035], 0.02, 0.005, Math.PI / 2, 1, 10)],
    ]),
    ...glasses(Y + 0.02, Z + 0.142, 0.053, 0.042),
    ...scarf(Y + 0.012, Z - 0.012, 0.145, 0.98),
    ['lenco', gem(0.032, [1.2, 0.8, 0.8], [0, Y - 0.142, Z + 0.075])],
    ...[1, -1].map((s): Piece => ['lenco', sheet((u, v) => [s * (0.01 + v * 0.055 + (u - 0.5) * (0.02 + v * 0.05)), Y - 0.14 - v * 0.11, Z + 0.085 + Math.sin(v * 2) * 0.02], 2, 3, 0.006)]),
  ]);

  // --- Arms: loose sleeves and thin hands. The right one holds a mug of enamel. ---
  const upper = (): Piece[] => [...[-0.6, 0.1, 0.8, 1.7].map((a): Piece => ['xale', feather([0.17 + Math.sin(a + 0.8) * 0.04, 1.235, 0.03 + Math.cos(a + 0.8) * 0.05], [0.42 + Math.sin(a + 0.8) * 0.12, -1, Math.cos(a + 0.8) * 0.28], 0.27, 0.075, [1, 0.5, Math.cos(a + 0.8)], 0.4, 2)]), ['blusa', skinOver(limb([0.2, 1.17, 0.03], [0.29, 0.93, 0.06], 0.07, 0.062), [0.06, 0.78, -0.1], [0.42, 1.3, 0.18], 0.05)]];
  const lower = (): Piece[] => [
    ['blusa', skinOver(limb([0.29, 0.93, 0.06], [0.31, 0.79, 0.09], 0.06, 0.066), [0.16, 0.66, -0.06], [0.44, 1.04, 0.22], 0.055)],
    ['pele', skinOver(melt(0.02, limb([0.31, 0.8, 0.09], [0.315, 0.7, 0.1], 0.026), ball([0.317, 0.665, 0.103], [0.024, 0.042, 0.038])), [0.25, 0.58, 0.02], [0.38, 0.84, 0.19], 0.027)],
    ...[0, 1, 2, 3].map((i): Piece => { const z = 0.072 + i * 0.02; return ['pele', strand([[0.32, 0.645, z], [0.325, 0.605, z + 0.003], [0.31, 0.572 + Math.abs(i - 1.5) * 0.007, z + 0.008]], [0.0115, 0.011, 0.006], 4, 3)]; }),
  ];
  /** Held so that it stands upright with the elbow bent. */
  const mug = (stand: (g: THREE.BufferGeometry) => THREE.BufferGeometry): Piece[] => ([
    ['esmalte', tube(0.045, 0.052, 0.085, [0, 0, 0])], ['azul', hoop([0, 0.087, 0], 0.052, 0.006, 0, 1, 10)], ['cafe', tube(0.046, 0.046, 0.003, [0, 0.084, 0], 8)],
    ['azul', bare(new THREE.TorusGeometry(0.028, 0.007, 4, 8).translate(0.07, 0.042, 0))],
  ] satisfies Piece[]).map(([stuff, g]): Piece => [stuff, stand(g)]);
  part('braco-e', upper());
  part('braco-d', other(upper()));
  part('antebraco-e', lower());
  part('antebraco-d', [...other(lower()), ...mug((g) => g.rotateX(Math.PI / 2).translate(-0.3, 0.63, 0.17))]);

  // --- The owl: a barn owl of the night, as wide as a door, with the same scarf and glasses. ---
  const trunkOf = melt(0.14, ball([0, 1.02, 0], [0.34, 0.42, 0.29]), ball([0, 0.72, -0.03], [0.24, 0.24, 0.21])), body = skinOver(trunkOf, [-0.48, 0.38, -0.42], [0.48, 1.56, 0.42], 0.14);
  /** On the skin of the body, at a height and an angle from the front. */
  const on = (y: number, a: number): Point => { let r = 0.5; for (let k = 0; k < 14; k++) r -= trunkOf(Math.sin(a) * r, y, Math.cos(a) * r) * 0.8; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  const claw = (s: number): Piece[] => [
    ['clara', skinOver(limb([s * 0.13, 0.62, 0.04], [s * 0.14, 0.4, 0.08], 0.09, 0.05), [s * 0.14 - 0.14, 0.28, -0.1], [s * 0.14 + 0.14, 0.76, 0.2], 0.08)],
    ...[-0.8, 0, 0.8].flatMap((a): Piece[] => { const u = Math.sin(a) * 0.1, v = Math.cos(a) * 0.1; return [['bico', strand([[s * 0.14, 0.38, 0.08], [s * 0.14 + u * 0.7, 0.36, 0.08 + v * 0.8], [s * 0.14 + u * 1.2, 0.29, 0.08 + v * 1.4], [s * 0.14 + u * 1.15, 0.22, 0.08 + v * 1.3]], [0.03, 0.032, 0.022, 0], 4, 4)]]; }),
  ];
  part('coruja', [
    ['clara', body], ...claw(1), ...claw(-1),
    ...ruff('clara', 4, 8, (row, a) => on(0.74 + row * 0.155, a * 0.36), 0.28, 0.1, 0.12),
    ...ruff('xale', 4, 11, (row, a) => on(0.76 + row * 0.17, Math.PI + a * 0.62), 0.38, 0.115, 0.16),
    // The tail, a fan.
    ...[-3, -2, -1, 0, 1, 2, 3].map((i): Piece => ['xale', feather([i * 0.04, 0.66, -0.17], [i * 0.16, -0.75, -0.8], 0.56 - Math.abs(i) * 0.03, 0.075, [0, 0.8, -0.6])]),
    ['ouro', gem(0.05, [1, 1, 0.5], [0, 1.3, 0.27])], ['brasa', gem(0.028, [1, 1, 0.6], [0, 1.3, 0.295])],
  ]);
  const O = 1.6, disc = (s: number, k: number, z: number, stuff: Piece[0]): Piece => [stuff, bare(new THREE.SphereGeometry(1, 12, 5).scale(0.145 * k, 0.17 * k, 0.05).rotateY(s * 0.28).rotateZ(-s * 0.28).translate(s * 0.108, O + 0.01, z))];
  part('mascara', [
    ['xale', skinOver(ball([0, O, 0.04], [0.285, 0.27, 0.25]), [-0.38, 1.25, -0.3], [0.38, 1.95, 0.38], 0.13)],
    // A face like a heart, dark at its edge.
    ...[1, -1].flatMap((s): Piece[] => [disc(s, 1.13, 0.225, 'xale'), disc(s, 1, 0.245, 'clara'),
      ['brasa', gem(0.058, [1, 1, 0.6], [s * 0.102, O + 0.02, 0.285])], ['pupila', gem(0.031, [1, 1, 0.6], [s * 0.098, O + 0.018, 0.308])], ['olho', gem(0.01, [1, 1, 0.6], [s * 0.098 + 0.012, O + 0.034, 0.322])],
      ['xale', strand([[s * 0.02, O + 0.05, 0.31], [s * 0.1, O + 0.115, 0.3], [s * 0.21, O + 0.16, 0.22]], [0.016, 0.022, 0], 5, 5)]]),
    ['bico', bare(strand([[0, O - 0.02, 0.28], [0, O - 0.05, 0.345], [0, O - 0.12, 0.35], [0, O - 0.155, 0.32]], [0.03, 0.036, 0.026, 0], 6, 6))],
    ...glasses(O + 0.02, 0.32, 0.105, 0.083),
    ...scarf(O + 0.02, 0.025, 0.305, 1.12),
    ['lenco', gem(0.06, [1.2, 0.8, 0.8], [0, O - 0.27, 0.2])],
    ...[1, -1].map((s): Piece => ['lenco', sheet((u, v) => [s * (0.02 + v * 0.12 + (u - 0.5) * (0.04 + v * 0.11)), O - 0.265 - v * 0.2, 0.225 + Math.sin(v * 2) * 0.05], 2, 3, 0.01)]),
  ]);

  // --- Wings: broad and round, two rows of feathers along a soft arm. ---
  const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const shoulder: Point = [0.26, 1.24, -0.06], wrist: Point = [0.98, 1.42, -0.12], tip: Point = [1.4, 1.34, -0.14];
  const row = (stuff: Piece[0], from: Point, to: Point, count: number, ways: [Point, Point], long: [number, number], wide: number, z: number): Piece[] =>
    Array.from({ length: count }, (_, i): Piece => { const t = (i + 0.5) / count, p = mix(from, to, t); return [stuff, feather([p[0], p[1], p[2] + z], mix(...ways, t), long[0] + (long[1] - long[0]) * t + roll(-0.02, 0.02), wide, [0, 0, 1], 0.4, 3)]; });
  const inner = (): Piece[] => [
    ['xale', strand([shoulder, [0.62, 1.38, -0.09], wrist], [0.1, 0.075, 0.06], 6, 6)],
    ...row('xale', shoulder, wrist, 6, [[-0.05, -1, 0], [0.25, -1, 0]], [0.6, 0.72], 0.12, -0.02), ...row('clara', shoulder, wrist, 6, [[0.05, -1, 0], [0.3, -1, 0]], [0.36, 0.42], 0.115, 0.025), ...row('xale', shoulder, wrist, 6, [[0.1, -1, 0], [0.35, -1, 0]], [0.19, 0.22], 0.11, 0.06),
  ];
  const outer = (): Piece[] => [
    ['xale', strand([wrist, [1.2, 1.41, -0.13], tip], [0.058, 0.045, 0.02], 6, 5)],
    ...row('xale', wrist, tip, 6, [[0.25, -1, 0], [0.95, -0.35, 0]], [0.76, 0.42], 0.1, -0.02), ...row('clara', wrist, tip, 6, [[0.3, -1, 0], [0.95, -0.4, 0]], [0.42, 0.28], 0.08, 0.02), ...row('xale', wrist, tip, 5, [[0.35, -1, 0], [0.95, -0.4, 0]], [0.21, 0.16], 0.07, 0.05),
  ];
  const flip = (pieces: Piece[]) => pieces.map(([stuff, g]): Piece => [stuff, mirrored(g)]);
  part('voo-e', inner());
  part('voo-d', flip(inner()));
  part('pluma-e', outer());
  part('pluma-d', flip(outer()));

  return model;
}

/** Coffee for two on a checked cloth, with corn cake: the size of a small table. It stands on the origin. */
export function buildCoffee() {
  const { model, part } = assemble('Matinta', LOOKS, { quadril: [0, 0, 0] });
  part('quadril', [
    ['lenco', sheet((u, v) => [(u - 0.5) * 1.0, 0.3 + Math.min(0, 0.44 - Math.max(Math.abs(u - 0.5) * 1.0, Math.abs(v - 0.5) * 0.8 + 0.1)) * 2.2, (v - 0.5) * 0.8], 14, 12, 0.012)],
    ['bolo', facets(new THREE.BoxGeometry(0.8, 0.27, 0.6).translate(0, 0.145, 0))], // the crate under the cloth
    ['inox', tube(0.1, 0.1, 0.34, [-0.16, 0.31, 0], 16)], ['azul', tube(0.104, 0.104, 0.16, [-0.16, 0.38, 0], 16)], ['inox', tube(0.1, 0.05, 0.07, [-0.16, 0.65, 0], 16)], ['azul', tube(0.055, 0.06, 0.09, [-0.16, 0.72, 0], 12)],
    ['azul', strand([[-0.26, 0.6, 0], [-0.35, 0.57, 0], [-0.35, 0.42, 0], [-0.26, 0.38, 0]], [0.018, 0.018], 5, 10)],
    ...[[0.06, 0.17], [0.09, -0.17]].flatMap(([x, z]): Piece[] => [['esmalte', tube(0.045, 0.055, 0.085, [x, 0.31, z])], ['azul', hoop([x, 0.397, z], 0.055, 0.007)], ['cafe', tube(0.049, 0.049, 0.003, [x, 0.393, z])], ['azul', bare(new THREE.TorusGeometry(0.028, 0.007, 5, 12).translate(x + 0.075, 0.35, z))]]),
    ['esmalte', tube(0.1, 0.15, 0.02, [0.27, 0.31, 0.0], 18)], ['bolo', tube(0.105, 0.1, 0.085, [0.27, 0.325, 0], 18)], ['clara', tube(0.098, 0.085, 0.012, [0.27, 0.41, 0], 18)],
  ]);
  return model;
}
