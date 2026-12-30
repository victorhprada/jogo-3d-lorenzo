// Bragi, made in code like thrym.ts until his sculpted model is ready: a tall old poet in a cloak of blank pages, with a beard down to his belt, a quill behind his ear and a harp with a single string.
// `harpa-e` hangs from his left hand: the game leaves it on the ground when it slips from him. `capa` is the cloak of pages.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xdca88a, 0.65, 0], barba: [0xcfc6bd, 0.85, 0], fio: [0xf2ece4, 0.85, 0], tunica: [0x4b3f8f, 0.85, 0], faixa: [0x2f2a5c, 0.8, 0], papel: [0xf5ecd4, 0.95, 0], papelao: [0xddcfae, 0.95, 0], ouro: [0xeebc4e, 0.3, 0.85],
  madeira: [0x7d4a2a, 0.45, 0], corda: [0xfff2c0, 0.2, 0.2, 0.7], louro: [0x5f8f4a, 0.7, 0], olho: [0xfffdf6, 0.2, 0], iris: [0x5b7fa8, 0.2, 0], pupila: [0x17171f, 0.1, 0], boca: [0x9a5048, 0.6, 0], tinta: [0x232a55, 0.3, 0], sandalia: [0x6d4a30, 0.7, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.98, 0], tronco: [0, 1.04, 0], cabeca: [0, 1.6, 0.02], juba: [0, 1.62, 0.12], saia: [0, 1.0, 0], capa: [0, 1.5, -0.08], 'harpa-e': [0.375, 0.86, 0.06],
  'braco-e': [0.23, 1.44, 0], 'antebraco-e': [0.33, 1.15, 0], 'coxa-e': [0.11, 0.92, 0], 'canela-e': [0.12, 0.5, 0.01],
};

export function buildBragi() {
  const { model, part, other } = assemble('Bragi', LOOKS, JOINTS), roll = dice(97);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

  part('quadril', [['tunica', skinOver(ball([0, 0.97, 0], [0.2, 0.14, 0.16]), [-0.3, 0.75, -0.26], [0.3, 1.2, 0.26], 0.08)]]);
  part('tronco', [
    ['tunica', skinOver(melt(0.06, ball([0, 1.14, 0], [0.185, 0.17, 0.14]), ball([0, 1.36, -0.005], [0.235, 0.15, 0.145])), [-0.34, 0.9, -0.24], [0.34, 1.6, 0.24], 0.07)], ['pele', strand([[0, 1.44, 0], [0, 1.64, 0.02]], [0.075, 0.062], 9, 3)],
    ['faixa', bare(new THREE.CylinderGeometry(0.187, 0.193, 0.09, 22, 1, true)).scale(1, 1, 0.8).translate(0, 1.04, 0)], ['ouro', facets(new THREE.BoxGeometry(0.075, 0.075, 0.025)).translate(0, 1.04, 0.16)],
    ['faixa', strand([[0.05, 1.02, 0.17], [0.075, 0.86, 0.2], [0.06, 0.68, 0.235]], [0.03, 0.034, 0.03], 5, 6)],
    ['tinta', bare(new THREE.CylinderGeometry(0.035, 0.045, 0.07, 10)).translate(-0.15, 0.965, 0.13)], ['ouro', bare(new THREE.CylinderGeometry(0.02, 0.02, 0.025, 8)).translate(-0.15, 1.01, 0.13)], // an ink pot, still full
  ]);
  part('saia', [['tunica', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.185 + w * 0.13 + Math.sin(a * 8) * 0.016 * w; return [Math.sin(a) * r, 1.04 - w * 0.86, Math.cos(a) * r * 0.84]; }, 40, 7, 0.02)], ['ouro', sheet((u, w) => { const a = u * Math.PI * 2, k = 0.93 + w * 0.05, r = 0.194 + k * 0.13 + Math.sin(a * 8) * 0.016 * k; return [Math.sin(a) * r, 1.04 - k * 0.86, Math.cos(a) * r * 0.84]; }, 40, 1, 0.012)]]);

  // --- The cloak: page over page, like the feathers of a bird, and not a word on any of them. ---
  const pages: Piece[] = [['papelao', sheet((u, w) => { const a = (u - 0.5) * 3.5 + Math.PI, r = 0.225 + w * 0.15; return [Math.sin(a) * r * 1.1, 1.53 - w * 1.18, Math.cos(a) * r * 0.8]; }, 22, 5, 0.018)]];
  for (let row = 0; row < 7; row++) {
    const n = 8 + (row % 2), w = row / 7;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n - 0.5) * 3.45 + Math.PI, r = 0.255 + w * 0.145, tilt = (roll() - 0.5) * 0.34, lift = 0.1 + roll() * 0.12, turn = Math.cos(a) * 0.8;
      const page = facets(new THREE.BoxGeometry(0.135, 0.205, 0.008)).translate(0, -0.1, 0).rotateZ(tilt).rotateX(-lift).rotateY(Math.atan2(Math.sin(a) * 1.1, turn));
      pages.push([roll() > 0.75 ? 'papelao' : 'papel', page.translate(Math.sin(a) * r * 1.1, 1.5 - w * 1.12, Math.cos(a) * r * 0.8)]);
    }
  }
  for (const s of [1, -1]) pages.push(['papel', facets(new THREE.BoxGeometry(0.15, 0.17, 0.01)).rotateX(-0.75).rotateZ(-s * 0.25).translate(s * 0.17, 1.53, 0.07)]);
  pages.push(['ouro', strand([[-0.15, 1.49, 0.13], [0, 1.45, 0.165], [0.15, 1.49, 0.13]], [0.012, 0.014, 0.012], 5, 7)]);
  part('capa', pages);

  const skull = melt(0.03, ball([0, 1.775, 0.02], [0.128, 0.155, 0.135]), ball([0, 1.68, 0.045], [0.09, 0.07, 0.085]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.2, 1.55, -0.19], [0.2, 2.0, 0.23], 0.047)], ['pele', strand([[0, 1.8, 0.148], [0, 1.75, 0.192], [0, 1.722, 0.186], [0, 1.715, 0.15]], [0.014, 0.019, 0.026, 0.014], 6, 6)], ['boca', gem([0.03, 0.014, 0.014], [0, 1.672, 0.137], 9, 5)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.032, 0.028, 0.014], [s * 0.055, 1.79, 0.138])], ['iris', gem([0.017, 0.019, 0.008], [s * 0.053, 1.788, 0.149], 9, 6)], ['pupila', gem([0.009, 0.01, 0.005], [s * 0.053, 1.788, 0.156], 7, 5)], ['pele', gem([0.036, 0.013, 0.014], [s * 0.056, 1.815, 0.143], 9, 4)],
      ['fio', strand([[s * 0.018, 1.875, 0.15], [s * 0.06, 1.862, 0.155], [s * 0.115, 1.822, 0.12]], [0.014, 0.019, 0.006], 5, 6)], // worried eyebrows: up in the middle
      ['pele', gem([0.022, 0.04, 0.026], [s * 0.135, 1.765, 0.01], 7, 5)], ['barba', strand([[s * 0.1, 1.9, 0.02], [s * 0.15, 1.8, -0.03], [s * 0.165, 1.64, -0.04], [s * 0.18, 1.5, 0.0]], [0.045, 0.05, 0.045, 0.006], 6, 8)],
      ...[0, 1, 2, 3].map((i): Piece => { const a = 0.35 + i * 0.42; return ['louro', facets(new THREE.OctahedronGeometry(0.045, 0)).scale(0.5, 1.15, 0.3).rotateZ(-s * (1.0 - i * 0.05)).rotateY(s * a).translate(s * Math.sin(a) * 0.155, 1.9 + (i % 2) * 0.012, Math.cos(a) * 0.15 + 0.01)]; }),
    ]),
    ['barba', skinOver((x, y, z) => Math.max(melt(0.04, ball([0, 1.785, -0.02], [0.155, 0.17, 0.155]), ball([0, 1.66, -0.06], [0.14, 0.13, 0.1]))(x, y, z), z - 0.005 - (y - 1.86) * 0.9), [-0.25, 1.44, -0.27], [0.25, 2.04, 0.18], 0.062)],
    ['papel', strand([[-0.15, 1.78, 0.04], [-0.2, 1.93, -0.02], [-0.23, 2.08, -0.09]], [0.008, 0.04, 0.004], 4, 7)], ['tinta', strand([[-0.145, 1.8, 0.06], [-0.135, 1.72, 0.11]], [0.009, 0.004], 4, 2)], // the quill
  ]);
  part('juba', [
    ['barba', skinOver(melt(0.04, ball([0, 1.6, 0.105], [0.115, 0.075, 0.07]), ball([0, 1.44, 0.15], [0.115, 0.17, 0.06])), [-0.2, 1.2, 0.0], [0.2, 1.74, 0.27], 0.055)],
    ...[-2, -1, 0, 1, 2].map((i): Piece => [i % 2 ? 'fio' : 'barba', strand([[i * 0.036, 1.58, 0.155], [i * 0.047, 1.4, 0.205], [i * 0.036 + 0.01, 1.22, 0.215], [i * 0.02 + 0.015, 1.06 + Math.abs(i) * 0.05, 0.225]], [0.028, 0.037, 0.03, 0.004], 5, 9)]),
    ...[1, -1].map((s): Piece => ['fio', strand([[s * 0.006, 1.703, 0.165], [s * 0.05, 1.692, 0.168], [s * 0.1, 1.63, 0.15], [s * 0.115, 1.55, 0.155]], [0.014, 0.024, 0.018, 0.004], 5, 8)]),
  ]);

  const upper = (): Piece[] => [['tunica', skinOver(melt(0.03, ball([0.235, 1.42, 0], [0.09, 0.09, 0.085]), limb([0.235, 1.42, 0], [0.33, 1.16, 0], 0.07, 0.058)), [0.08, 1.0, -0.17], [0.48, 1.58, 0.17], 0.062)]];
  const lower = (): Piece[] => [
    ['tunica', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.055 + w * 0.045; return [0.332 + w * 0.03 + Math.cos(a) * r, 1.17 - w * 0.2, Math.sin(a) * r + w * 0.02]; }, 14, 3, 0.012)], ['ouro', bare(new THREE.TorusGeometry(0.1, 0.012, 5, 16).rotateX(Math.PI / 2)).translate(0.362, 0.975, 0.02)],
    ['pele', skinOver(melt(0.02, limb([0.335, 1.14, 0], [0.368, 0.9, 0.035], 0.042, 0.032), ball([0.375, 0.845, 0.045], [0.038, 0.058, 0.032])), [0.2, 0.7, -0.1], [0.5, 1.24, 0.17], 0.045)],
    ...[-1, 0, 1].map((i): Piece => [i ? 'pele' : 'tinta', strand([[0.376, 0.815, 0.047 + i * 0.019], [0.378, 0.76, 0.056 + i * 0.022]], [0.0145, 0.01], 4, 2)]), // ink on a finger, all the same
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  // --- The harp, with one string left. ---
  part('harpa-e', [
    ['madeira', strand([[0.375, 0.5, 0.1], [0.375, 0.62, 0.3], [0.375, 0.86, 0.42], [0.375, 1.12, 0.46], [0.375, 1.3, 0.38]], [0.05, 0.048, 0.042, 0.036, 0.04], 8, 14)], ['madeira', strand([[0.375, 1.3, 0.38], [0.375, 1.27, 0.24], [0.375, 1.33, 0.1], [0.375, 1.38, 0.02]], [0.036, 0.032, 0.036, 0.045], 8, 9)],
    ['madeira', strand([[0.375, 0.5, 0.1], [0.375, 0.9, 0.05], [0.375, 1.38, 0.02]], [0.055, 0.036, 0.034], 8, 8)], ['corda', strand([[0.375, 0.585, 0.235], [0.375, 1.275, 0.235]], [0.007, 0.007], 5, 2)],
    ...[0, 1, 2, 3].map((i): Piece => ['ouro', gem([0.018, 0.018, 0.018], [0.41, 1.3 + (i % 2) * 0.015, 0.1 + i * 0.075], 6, 4)]), ['ouro', gem([0.06, 0.06, 0.06], [0.375, 1.4, 0.0], 10, 7)], ['corda', strand([[0.4, 1.29, 0.32], [0.43, 1.16, 0.34], [0.41, 1.08, 0.31], [0.44, 1.02, 0.33]], [0.005, 0.005, 0.005, 0.002], 4, 8)],
  ]);
  const thigh = (): Piece[] => [['tunica', strand([[0.11, 0.92, 0], [0.12, 0.5, 0.01]], [0.085, 0.06], 6, 3)]];
  const shin = (): Piece[] => [['pele', strand([[0.12, 0.52, 0.01], [0.12, 0.08, 0]], [0.056, 0.04], 7, 3)], ['pele', skinOver(floorAt(0.02, melt(0.02, ball([0.122, 0.05, 0.065], [0.056, 0.045, 0.115]), ball([0.12, 0.07, -0.01], [0.046, 0.055, 0.05]))), [-0.0, -0.07, -0.15], [0.25, 0.2, 0.28], 0.05)], ['sandalia', bare(new THREE.CylinderGeometry(1, 1, 0.025, 14)).scale(0.068, 1, 0.14).translate(0.122, 0.0125, 0.05)], ...[0.03, 0.1].map((z): Piece => ['sandalia', strand([[0.062, 0.03, z], [0.122, 0.1, z - 0.01], [0.182, 0.03, z]], [0.013, 0.013, 0.013], 4, 5)])];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
