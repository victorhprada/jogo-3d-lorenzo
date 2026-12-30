// Barba Ruiva, made in code until his sculpted model is ready: a huge man just out of the water, trousers rolled up, a frog on his head and arms made to hug people.
// He is a boy, a man and an old man in the same day: `barba` is the red beard, `barbab` the white one, and the boy has none. `pompom` is the beard after it dries. buildPuddle() makes the puddle that never dries.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xe8a583, 0.35, 0.05], ruivo: [0xd23a14, 0.45, 0, 0.12], branco: [0xeef0ea, 0.5, 0, 0.1], colete: [0x2f8a86, 0.8, 0], calca: [0x4a5a86, 0.85, 0], corda: [0xd9b981, 0.9, 0], agua: [0x9fe8ff, 0.05, 0.1, 0.6], folha: [0x4fae4a, 0.5, 0], flor: [0xc79bf0, 0.5, 0, 0.25],
  sapo: [0x7fd04a, 0.35, 0, 0.1], olho: [0xffffff, 0.2, 0, 0.1], iris: [0x4aa8d8, 0.2, 0, 0.3], pupila: [0x10151c, 0.1, 0], boca: [0x8a2f35, 0.5, 0], dente: [0xfffaf0, 0.3, 0], nariz: [0xe88468, 0.4, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.72, 0], tronco: [0, 0.8, 0], cabeca: [0, 1.46, 0.05], barba: [0, 1.56, 0.12], barbab: [0, 1.56, 0.12], pompom: [0, 1.5, 0.14],
  'braco-e': [0.38, 1.36, 0], 'antebraco-e': [0.55, 1.05, 0.02], 'coxa-e': [0.17, 0.66, 0], 'canela-e': [0.19, 0.37, 0.02],
};

export function buildBarba() {
  const { model, part, other } = assemble('Barba', LOOKS, JOINTS), roll = dice(53), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

  part('quadril', [['calca', skinOver(ball([0, 0.73, 0], [0.33, 0.19, 0.27]), [-0.46, 0.46, -0.4], [0.46, 1.0, 0.4], 0.09)]]);
  const trunk = melt(0.1, ball([0, 0.98, 0.05], [0.37, 0.29, 0.33]), ball([0, 1.26, 0], [0.4, 0.23, 0.26]));
  part('tronco', [
    ['pele', skinOver(trunk, [-0.55, 0.58, -0.42], [0.55, 1.62, 0.52], 0.12)],
    ['colete', skinOver((x, y, z) => Math.max(trunk(x, y, z) - 0.028, 0.15 - Math.abs(x) - Math.max(0, 0.02 - z) * 3, 0.86 - y), [-0.6, 0.78, -0.46], [0.6, 1.64, 0.56], 0.088)],
    ['corda', bare(new THREE.TorusGeometry(0.335, 0.03, 5, 26).rotateX(Math.PI / 2).scale(1, 1, 0.9)).translate(0, 0.79, 0.035)], ['corda', strand([[0.05, 0.79, 0.35], [0.09, 0.68, 0.37], [0.07, 0.57, 0.36]], [0.022, 0.02, 0.012], 5, 5)],
    ['boca', gem([0.018, 0.018, 0.01], [0, 0.94, 0.385], 7, 5)],
    // Water hyacinths that came along on his shoulder.
    ...[[0.3, 1.5, 0.02], [0.4, 1.47, -0.09], [0.22, 1.51, -0.1]].map(([x, y, z]): Piece => ['folha', gem([0.085, 0.022, 0.08], [x, y, z], 9, 5)]),
    ...Array.from({ length: 7 }, (_, i): Piece => ['flor', gem([0.026, 0.034, 0.026], [0.3 + Math.sin(i * 2.4) * 0.03, 1.55 + i * 0.022, -0.03 + Math.cos(i * 2.4) * 0.03], 6, 5)]),
  ]);

  const skull = melt(0.05, ball([0, 1.66, 0.06], [0.2, 0.2, 0.19]), ball([0, 1.54, 0.09], [0.18, 0.12, 0.155]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.3, 1.36, -0.22], [0.3, 1.94, 0.34], 0.075)], ['nariz', gem([0.062, 0.055, 0.065], [0, 1.63, 0.265], 11, 8)], ['boca', gem([0.085, 0.042, 0.03], [0, 1.535, 0.23], 11, 6)], ['dente', bare(new THREE.BoxGeometry(0.1, 0.022, 0.012)).translate(0, 1.556, 0.257)],
    ['ruivo', skinOver((x, y, z) => Math.max(ball([0, 1.7, 0.02], [0.225, 0.215, 0.215])(x, y, z), z - 0.1 - (y - 1.78) * 1.2), [-0.34, 1.42, -0.3], [0.34, 2.02, 0.34], 0.085)],
    ...Array.from({ length: 7 }, (_, i): Piece => { const a = (i / 6 - 0.5) * 3.4; return ['ruivo', strand([[Math.sin(a) * 0.16, 1.7, -0.02 - Math.cos(a) * 0.12], [Math.sin(a) * 0.23, 1.52, 0.0 - Math.cos(a) * 0.2], [Math.sin(a) * 0.235, 1.38 + roll() * 0.05, -Math.cos(a) * 0.21]], [0.062, 0.055, 0.006], 5, 4)]; }),
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.05, 0.054, 0.022], [s * 0.08, 1.7, 0.22])], ['iris', gem([0.029, 0.032, 0.01], [s * 0.076, 1.7, 0.239], 9, 6)], ['pupila', gem([0.015, 0.018, 0.006], [s * 0.075, 1.7, 0.248], 7, 5)], ['olho', gem([0.007, 0.007, 0.004], [s * 0.069, 1.708, 0.254], 5, 4)],
      ['ruivo', strand([[s * 0.028, 1.822, 0.232], [s * 0.085, 1.818, 0.222], [s * 0.15, 1.765, 0.17]], [0.018, 0.027, 0.008], 5, 5)], ['pele', gem([0.035, 0.055, 0.04], [s * 0.212, 1.64, 0.04], 8, 6)], ['nariz', gem([0.035, 0.022, 0.012], [s * 0.125, 1.61, 0.2], 8, 5)],
    ]),
    // The frog, who goes wherever he goes.
    ['sapo', skinOver(melt(0.02, ball([0.03, 1.93, 0.03], [0.085, 0.05, 0.08]), ball([0.03, 1.96, 0.075], [0.06, 0.035, 0.05])), [-0.1, 1.84, -0.1], [0.17, 2.06, 0.19], 0.048)],
    ...[1, -1].flatMap((s): Piece[] => [['sapo', gem([0.024, 0.024, 0.022], [0.03 + s * 0.036, 1.995, 0.075], 8, 6)], ['pupila', gem([0.011, 0.013, 0.008], [0.03 + s * 0.038, 1.998, 0.094], 6, 5)], ['sapo', gem([0.026, 0.022, 0.04], [0.03 + s * 0.085, 1.915, 0.03], 7, 5)]]),
    ['pupila', strand([[-0.012, 1.955, 0.123], [0.03, 1.948, 0.13], [0.072, 1.955, 0.123]], [0.004, 0.005, 0.004], 4, 4)],
  ]);
  // --- The beard, wet: long, heavy and dripping. ---
  const wet = (hair: 'ruivo' | 'branco'): Piece[] => {
    const seed = dice(8), mass = skinOver(melt(0.05, ball([0, 1.45, 0.17], [0.19, 0.12, 0.11]), ball([0, 1.27, 0.25], [0.15, 0.17, 0.09]), ball([0.15, 1.57, 0.1], [0.06, 0.1, 0.1]), ball([-0.15, 1.57, 0.1], [0.06, 0.1, 0.1])), [-0.32, 1.0, -0.04], [0.33, 1.78, 0.46], 0.098);
    return [
      [hair, mass], ...[1, -1].map((s): Piece => [hair, strand([[s * 0.01, 1.588, 0.29], [s * 0.09, 1.59, 0.285], [s * 0.17, 1.52, 0.235], [s * 0.2, 1.42, 0.21]], [0.03, 0.042, 0.032, 0.005], 6, 6)]),
      ...Array.from({ length: 7 }, (_, i): Piece[] => { const s = i / 3 - 1, low = 0.94 + Math.abs(s) * 0.14 + seed() * 0.05; return [[hair, strand([[s * 0.13, 1.3, 0.27], [s * 0.15, 1.15, 0.36 - Math.abs(s) * 0.05], [s * 0.14, low, 0.39 - Math.abs(s) * 0.06]], [0.045, 0.036, 0.004], 5, 6)], ['agua', gem([0.017, 0.026, 0.017], [s * 0.14, low - 0.025, 0.39 - Math.abs(s) * 0.06], 6, 5)]]; }).flat(),
    ];
  };
  part('barba', wet('ruivo')); part('barbab', wet('branco'));
  // --- And dry. ---
  const puff = facets(new THREE.IcosahedronGeometry(1, 2)).scale(0.42, 0.37, 0.27).translate(0, 1.33, 0.27);
  part('pompom', [['ruivo', puff], ...tufts(puff, 6, 0.08, roll, (p, n) => (p.z > 0.12 ? { to: v(0, 0, 0).add(n), long: 0.13 } : null)).map((g): Piece => ['ruivo', g]), ...[1, -1].map((s): Piece => ['ruivo', gem([0.13, 0.1, 0.09], [s * 0.1, 1.56, 0.3], 9, 7)])]);

  const upper = (): Piece[] => [['pele', skinOver(limb([0.37, 1.35, 0], [0.55, 1.05, 0.02], 0.13, 0.1), [0.1, 0.82, -0.26], [0.8, 1.62, 0.28], 0.08)]];
  const lower = (): Piece[] => [
    ['pele', skinOver(melt(0.03, limb([0.55, 1.05, 0.02], [0.65, 0.78, 0.07], 0.1, 0.085), ball([0.69, 0.66, 0.09], [0.08, 0.11, 0.09])), [0.32, 0.42, -0.2], [0.92, 1.3, 0.32], 0.075)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.7, 0.61, 0.09 + i * 0.058], [0.735, 0.51, 0.1 + i * 0.066], [0.72, 0.44, 0.115 + i * 0.066]], [0.038, 0.036, 0.026], 6, 4)]), ['pele', strand([[0.665, 0.68, 0.15], [0.645, 0.6, 0.215], [0.655, 0.54, 0.225]], [0.032, 0.034, 0.024], 6, 4)],
    ['corda', bare(new THREE.TorusGeometry(0.092, 0.018, 5, 14).rotateX(Math.PI / 2 - 0.2).rotateZ(0.38)).translate(0.65, 0.775, 0.07)], ['agua', gem([0.016, 0.026, 0.016], [0.56, 0.93, 0.0], 6, 5)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['calca', skinOver(limb([0.17, 0.66, 0], [0.19, 0.38, 0.02], 0.155, 0.125), [-0.12, 0.12, -0.28], [0.48, 0.96, 0.3], 0.085)], ['calca', bare(new THREE.TorusGeometry(0.115, 0.032, 6, 16).rotateX(Math.PI / 2)).translate(0.19, 0.35, 0.02)]];
  const shin = (): Piece[] => [['pele', skinOver(floorAt(0, melt(0.04, limb([0.19, 0.37, 0.02], [0.195, 0.12, 0.0], 0.09, 0.07), ball([0.205, 0.06, 0.09], [0.1, 0.07, 0.17]))), [0.03, -0.07, -0.16], [0.38, 0.52, 0.34], 0.068)], ...[-1, 0, 1].map((i): Piece => ['pele', gem([0.032, 0.03, 0.036], [0.205 + i * 0.055, 0.032, 0.25 - Math.abs(i) * 0.02], 7, 5)])];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** The puddle that never dries, in real metres: water with an uneven edge, the wet ground around it, and one ripple to repeat. */
export function buildPuddle(radius: number) {
  const blob = (r: number, y: number) => { const g = new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + Math.sin(a * 3 + 1) * 0.05 + Math.sin(a * 7) * 0.035; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } return g.translate(0, y, 0); };
  return { water: blob(radius, 0.07), ground: blob(radius + 0.8, 0.045), ripple: new THREE.RingGeometry(0.94, 1, 40).rotateX(-Math.PI / 2).translate(0, 0.09, 0) };
}
