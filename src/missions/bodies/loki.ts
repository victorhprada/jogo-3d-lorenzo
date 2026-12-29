// Loki, made in code like thrym.ts until his sculpted model is ready. Slim, crooked smile, half a mask of copper and hair like fire.
// 2 m tall. He hovers, with the poses of Barão Eclipse. From his belt hangs a broken link of the chain of Fenrir.
import * as THREE from 'three';
import { assemble, ball, bare, carve, dice, facets, hoop, limb, melt, sheet, skinOver, strand, type Look, type Point, type Shape } from './sculpt.ts';

const LOOKS = {
  pele: [0xd9b59a, 0.6, 0], tunica: [0x143a2c, 0.75, 0], casaco: [0x0c241d, 0.7, 0], forro: [0x8a3b1c, 0.6, 0], cobre: [0xc06a35, 0.3, 0.95],
  couro: [0x2a1a14, 0.7, 0], cabelo: [0xb8431a, 0.5, 0], ferro: [0x4a4d55, 0.5, 0.9], dente: [0xf2ead8, 0.4, 0], olho: [0x4dff8f, 0.3, 0, 5], chama: [0x3dff88, 0.3, 0, 3],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.0, 0], tronco: [0, 1.08, 0], cabeca: [0, 1.6, 0.02], 'braco-e': [0.24, 1.49, 0], 'antebraco-e': [0.31, 1.2, 0.01],
  'coxa-e': [0.1, 0.98, 0], 'canela-e': [0.12, 0.54, 0.02], capa: [0, 1.52, -0.12],
};

export function buildLoki() {
  const { model, part, other } = assemble('Loki', LOOKS, JOINTS), roll = dice(5);
  const ring = (...from: Parameters<typeof hoop>): Piece => ['cobre', hoop(...from)];

  // --- Hips, belt, and the skirts of a coat longer on one side. ---
  const skirt = (from: number, to: number, long: number): Piece[] => [0, 1].map((inside): Piece => [inside ? 'forro' : 'casaco', sheet((u, v) => {
    const a = from + (to - from) * u, r = 0.185 + v * 0.17 + Math.sin(u * 14) * 0.018 * v - inside * 0.012;
    return [Math.sin(a) * r, 1.06 - v * long * (1 - Math.abs(u - 0.5) * 0.35), Math.cos(a) * r * 0.85];
  }, 10, 5, inside ? 0.004 : -0.004)]);
  part('quadril', [
    ['tunica', skinOver(ball([0, 1.0, 0], [0.18, 0.15, 0.14]), [-0.28, 0.78, -0.24], [0.28, 1.22, 0.24], 0.075)],
    ...skirt(0.75, Math.PI + 0.1, 0.62), ...skirt(Math.PI + 0.1, Math.PI * 2 - 0.55, 0.44),
    ['couro', bare(new THREE.TorusGeometry(0.172, 0.028, 5, 18).rotateX(Math.PI / 2).scale(1, 1.3, 0.82).translate(0, 1.075, 0))],
    ['cobre', facets(new THREE.CylinderGeometry(0.055, 0.06, 0.03, 6).rotateX(Math.PI / 2).translate(0, 1.075, 0.16))],
    ['ferro', bare(new THREE.TorusGeometry(0.045, 0.015, 5, 10).scale(0.8, 1.2, 1).translate(0.13, 0.99, 0.155))], ['ferro', bare(new THREE.TorusGeometry(0.045, 0.015, 5, 8, 4.6).rotateY(1.3).scale(1, 1.2, 1).translate(0.13, 0.9, 0.16))],
  ]);

  const trunk = melt(0.09, ball([0, 1.4, 0], [0.205, 0.18, 0.135]), ball([0, 1.17, 0], [0.15, 0.17, 0.112]), ball([0.17, 1.49, 0], [0.09, 0.075, 0.085]), ball([-0.17, 1.49, 0], [0.09, 0.075, 0.085]));
  /** Where the chest is, seen from the front; never behind the middle of the body. */
  const front = (x: number, y: number) => { let z = 0.3; for (let k = 0; k < 24 && z > 0 && trunk(x, y, z) > 0.004; k++) z -= trunk(x, y, z) * 0.8; return Math.max(z, 0); };
  const chain = Array.from({ length: 7 }, (_, i): Piece => { const t = i / 6; return ['cobre', facets(new THREE.OctahedronGeometry(0.018).translate(-0.02 + Math.sin(t * 3) * 0.012, 1.5 - t * 0.38, 0.137 - (t - 0.3) ** 2 * 0.05))]; });
  part('tronco', [
    ['tunica', skinOver(trunk, [-0.35, 0.95, -0.25], [0.35, 1.68, 0.25], 0.055)],
    // Lapels of the coat, open over the tunic, and a high collar.
    ...[1, -1].map((s): Piece => ['casaco', sheet((u, v) => { const x = s * (0.05 + v * 0.02 + u * 0.12 * (1 - v * 0.3)), y = 1.54 - v * 0.42; return [x, y, front(x, y) + 0.022 - u * 0.006]; }, 3, 6, s * 0.012)]),
    ...[1, -1].map((s): Piece => ['forro', sheet((u, v) => { const x = s * (0.04 + v * 0.02 + u * 0.05 * (1 - v)), y = 1.55 - v * 0.3; return [x, y, front(x, y) + 0.034]; }, 2, 4, s * 0.012)]),
    ['casaco', sheet((u, v) => { const a = 0.75 + u * (Math.PI * 2 - 1.5), r = 0.1 + v * 0.06; return [Math.sin(a) * r * 1.1, 1.53 + v * 0.15, Math.cos(a) * r]; }, 14, 2, 0.012)],
    ...chain,
    // One shoulder of copper scales; the other goes bare, as nothing about him matches.
    ...[0, 1, 2].flatMap((row) => [-1, 0, 1].map((i): Piece => ['cobre', facets(new THREE.SphereGeometry(0.075, 6, 3, 0, Math.PI * 2, 0, 1.2).scale(1, 0.7, 1).rotateZ(-0.35 - row * 0.4).rotateY(-i * 0.5).translate(0.2 + row * 0.035, 1.53 - row * 0.045, i * 0.075))])),
    ['cabelo', strand([[-0.12, 1.55, 0.06], [0, 1.52, 0.125], [0.12, 1.55, 0.06]], [0.045, 0.05, 0.045], 6, 6)],
  ]);

  // --- Head ---
  const face = melt(0.045, ball([0, 1.8, 0.02], [0.108, 0.135, 0.125]), limb([0, 1.72, 0.06], [0, 1.655, 0.095], 0.068, 0.03), limb([0, 1.6, 0], [0, 1.7, 0.01], 0.055), limb([0, 1.8, 0.135], [0, 1.745, 0.168], 0.017, 0.02),
    limb([0.03, 1.835, 0.128], [0.09, 1.862, 0.09], 0.016, 0.011), limb([-0.03, 1.835, 0.128], [-0.09, 1.862, 0.09], 0.016, 0.011), ball([0.062, 1.755, 0.085], [0.035, 0.025, 0.035]), ball([-0.062, 1.755, 0.085], [0.035, 0.025, 0.035]),
    limb([0.1, 1.78, 0.01], [0.155, 1.86, -0.03], 0.022, 0.006), limb([-0.1, 1.78, 0.01], [-0.155, 1.86, -0.03], 0.022, 0.006));
  const eyes = melt(0.01, ball([0.045, 1.808, 0.135], [0.027, 0.015, 0.03]), ball([-0.045, 1.808, 0.135], [0.027, 0.015, 0.03])), mouth = strandShape([[-0.045, 1.708, 0.14], [0.01, 1.697, 0.155], [0.06, 1.722, 0.13]], 0.011);
  function strandShape(line: Point[], r: number): Shape { return melt(0.01, ...line.slice(1).map((p, i) => limb(line[i], p, r))); }
  /** Half a mask of copper over the left side, with its own brow, following the face underneath. */
  const mask: Shape = carve(0.004, (x, y, z) => Math.max(face(x, y, z) - 0.014, 0.012 - x, 1.742 + x * 0.25 - y, y - 1.885, 0.02 - z), ball([0.045, 1.808, 0.14], [0.03, 0.017, 0.05]));
  const hair: Piece[] = [];
  for (let i = 0; i < 26; i++) { // swept up and back, like a fire in the wind
    const a = (i / 25) * 2 - 1, up = 1 - Math.abs(a), long = 0.2 + up * 0.16 + roll(-0.03, 0.05), back = i % 2;
    const x = a * 0.1, y = 1.885 + up * 0.035 - back * 0.03, z = 0.085 - back * 0.1 - Math.abs(a) * 0.06;
    hair.push(['cabelo', strand([[x, y - 0.02, z], [x * 1.35 + roll(-0.015, 0.015), y + long * (0.32 + up * 0.25), z - long * 0.25], [x * 1.5 + roll(-0.03, 0.03), y + long * (0.35 + up * 0.35), z - long * 0.85], [x * 1.25, y + long * (0.3 + up * 0.6), z - long * 1.25]], [0.038, 0.049, 0.029, 0], 4, 4, false)]);
  }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) hair.push(['cabelo', strand([[s * 0.1, 1.86 - i * 0.045, -0.02 - i * 0.02], [s * 0.115, 1.76 - i * 0.04, -0.09 - i * 0.02], [s * 0.09, 1.66 - i * 0.03, -0.12 - i * 0.015]], [0.039, 0.046, 0], 4, 3, false)]);
  for (let row = 0; row < 3; row++) for (let i = -2; i <= 2; i++) hair.push(['cabelo', strand([[i * 0.035, 1.92 - row * 0.05, -0.07 - row * 0.02], [i * 0.045, 1.83 - row * 0.05, -0.145 + Math.abs(i) * 0.012], [i * 0.04, 1.7 - row * 0.05, -0.15 + Math.abs(i) * 0.02]], [0.035, 0.04, 0], 4, 3, false)]);
  hair.push(['cabelo', strand([[0, 1.655, 0.115], [0.004, 1.61, 0.135], [0.012, 1.565, 0.12]], [0.022, 0.018, 0], 5, 3)]); // a thin goatee
  part('cabeca', [
    ['pele', skinOver(carve(0.012, carve(0.012, face, eyes), mouth), [-0.2, 1.52, -0.16], [0.2, 2.0, 0.24], 0.0245)],
    ['cobre', skinOver(mask, [-0.02, 1.7, -0.02], [0.16, 1.93, 0.22], 0.017)],
    ...[1, -1].map((s): Piece => ['olho', facets(new THREE.OctahedronGeometry(0.019, 1).scale(1.25, 0.62, 0.8).rotateZ(s * 0.3).translate(s * 0.046, 1.808, 0.119))]),
    ['dente', strand([[-0.036, 1.708, 0.128], [0.01, 1.699, 0.141], [0.05, 1.718, 0.12]], [0.004, 0.0085, 0.005], 4, 5)],
    ...hair,
  ]);

  part('capa', [0, 1].map((inside): Piece => [inside ? 'forro' : 'casaco', sheet((u, v) => {
    const s = u * 2 - 1, fold = Math.sin(u * 17) * 0.028 * v;
    return [s * (0.17 + v * 0.2), 1.53 - v * (1.02 + Math.cos(u * 9) * 0.06), -0.13 - v * 0.2 - fold + s * s * 0.07 + inside * 0.012];
  }, 14, 7, inside ? -0.004 : 0.004)]));

  // --- Arms: a green flame, which is no fire at all, in the right hand. ---
  const upper = (): Piece[] => [['casaco', skinOver(limb([0.24, 1.49, 0], [0.31, 1.2, 0.01], 0.077, 0.058), [0.08, 1.05, -0.15], [0.46, 1.63, 0.15], 0.055)]];
  const lower = (): Piece[] => {
    const fingers = [0, 1, 2, 3].map((i): Piece => { const z = -0.018 + i * 0.024; return ['couro', strand([[0.352, 0.905, z + 0.02], [0.366, 0.862, z + 0.028], [0.352, 0.815, z + 0.04]], [0.0125, 0.0125, 0.006], 4, 3)]; });
    return [
      ['casaco', skinOver(limb([0.31, 1.2, 0.01], [0.34, 0.99, 0.015], 0.058, 0.05), [0.18, 0.86, -0.12], [0.46, 1.32, 0.14], 0.05)],
      ['couro', skinOver(melt(0.02, limb([0.337, 1.02, 0.015], [0.346, 0.95, 0.018], 0.04, 0.033), ball([0.35, 0.918, 0.022], [0.025, 0.04, 0.04])), [0.26, 0.84, -0.06], [0.43, 1.09, 0.1], 0.03)],
      ...fingers, ['couro', strand([[0.345, 0.935, 0.045], [0.325, 0.9, 0.075], [0.325, 0.865, 0.08]], [0.013, 0.013, 0.007], 4, 3)],
      ring([0.334, 1.03, 0.015], 0.058, 0.013), ring([0.322, 1.12, 0.013], 0.063, 0.009),
    ];
  };
  part('braco-e', upper());
  part('braco-d', other(upper()));
  part('antebraco-e', lower());
  part('antebraco-d', [...other(lower()), ...[0, 1, 2].map((i): Piece => { const a = i * 2.1; return ['chama', strand([[-0.35 + Math.sin(a) * 0.03, 0.83, 0.06 + Math.cos(a) * 0.03], [-0.35 + Math.sin(a + 0.8) * 0.05, 0.75, 0.07 + Math.cos(a + 0.8) * 0.05], [-0.35 + Math.sin(a + 2) * 0.02, 0.66 - i * 0.03, 0.08]], [0.02, 0.034, 0], 5, 4)]; })]);

  // --- Legs: scales like those of the salmon he turns into, and boots with curled tips. ---
  const thigh = (): Piece[] => [['tunica', skinOver(limb([0.1, 0.96, 0], [0.12, 0.55, 0.015], 0.098, 0.064), [-0.06, 0.42, -0.16], [0.28, 1.12, 0.16], 0.065)]];
  const shin = (): Piece[] => [
    ['couro', skinOver(melt(0.03, limb([0.12, 0.54, 0.02], [0.125, 0.1, 0], 0.068, 0.045), ball([0.128, 0.05, 0.055], [0.048, 0.045, 0.115])), [0, -0.03, -0.12], [0.25, 0.68, 0.24], 0.047)],
    ['couro', strand([[0.128, 0.04, 0.13], [0.129, 0.045, 0.2], [0.13, 0.09, 0.23], [0.13, 0.125, 0.2]], [0.034, 0.022, 0.013, 0], 5, 5)],
    ring([0.12, 0.5, 0.018], 0.073, 0.014), ring([0.125, 0.14, 0.002], 0.053, 0.01), ['cobre', facets(new THREE.OctahedronGeometry(0.04).scale(0.8, 1.3, 0.5).translate(0.12, 0.53, 0.09))],
  ];
  part('coxa-e', thigh());
  part('coxa-d', other(thigh()));
  part('canela-e', shin());
  part('canela-d', other(shin()));
  return model;
}
