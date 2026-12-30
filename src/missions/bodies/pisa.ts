// The Pisadeira, made in code like thrym.ts until her sculpted model is ready: all elbows and knees, in striped pyjamas, with curlers in her hair, a sleeping mask on her forehead, long red nails and a pair of wooden clogs that wake the whole street.
// The clogs are part of the shins. buildTiles() is the pile of roof tiles she stands on when there is no roof under her.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xd9b08c, 0.65, 0], cabelo: [0xb8b4c4, 0.8, 0], bobe: [0xff6fa8, 0.45, 0], pijama: [0x2f8f9e, 0.9, 0], claro: [0xe9f4ee, 0.9, 0], botao: [0xffc93c, 0.3, 0.2], mascara: [0x6a4bb0, 0.6, 0],
  olho: [0xfffbe8, 0.2, 0], iris: [0xd0431f, 0.2, 0, 0.25], pupila: [0x14101a, 0.1, 0], boca: [0x8c3a3f, 0.5, 0], dente: [0xf6efd8, 0.3, 0], unha: [0xd8213b, 0.15, 0], madeira: [0xb87a45, 0.55, 0], couro: [0x7a2f2a, 0.5, 0], telha: [0xc4623a, 0.85, 0], telha2: [0xa84c2c, 0.85, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.0, 0], tronco: [0, 1.06, 0], cabeca: [0, 1.58, 0.06], juba: [0, 1.76, 0.0], mandibula: [0, 1.62, 0.08],
  'braco-e': [0.2, 1.44, 0.02], 'antebraco-e': [0.34, 1.12, 0.0], 'coxa-e': [0.09, 0.95, 0], 'canela-e': [0.12, 0.54, 0.02],
};

export function buildPisa() {
  const { model, part, other } = assemble('Pisa', LOOKS, JOINTS), roll = dice(29);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

  part('quadril', [['pijama', skinOver(ball([0, 0.99, 0], [0.155, 0.12, 0.125]), [-0.25, 0.78, -0.22], [0.25, 1.2, 0.22], 0.062)]]);
  const trunk = melt(0.06, ball([0, 1.14, 0], [0.135, 0.14, 0.11]), ball([0, 1.36, 0.0], [0.185, 0.15, 0.12]), ball([0, 1.46, -0.05], [0.15, 0.09, 0.1]));
  part('tronco', [
    ['pijama', skinOver(trunk, [-0.28, 0.92, -0.24], [0.28, 1.64, 0.21], 0.058)], ['pele', strand([[0, 1.46, 0.0], [0, 1.55, 0.05], [0, 1.64, 0.08]], [0.055, 0.045, 0.045], 8, 4)],
    ['pijama', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.145 + w * 0.045 + Math.sin(a * 5) * 0.012 * w; return [Math.sin(a) * r, 1.1 - w * 0.24, Math.cos(a) * r * 0.86]; }, 24, 2, 0.015)],
    ...[1, -1].map((s): Piece => ['claro', facets(new THREE.BoxGeometry(0.105, 0.05, 0.018)).rotateZ(-s * 0.75).rotateX(-0.25).translate(s * 0.052, 1.475, 0.098)]), ...[1.4, 1.27, 1.14, 1.01].map((y): Piece => ['botao', gem([0.018, 0.018, 0.012], [0, y, y > 1.35 ? 0.122 : y > 1.2 ? 0.124 : y > 1.1 ? 0.112 : 0.142], 7, 5)]),
    ['claro', facets(new THREE.BoxGeometry(0.075, 0.075, 0.014)).rotateY(0.45).translate(0.088, 1.35, 0.11)], ['bobe', gem([0.02, 0.018, 0.008], [0.092, 1.352, 0.119], 7, 4)], // a pocket with a little heart
  ]);

  const skull = melt(0.03, ball([0, 1.78, 0.06], [0.118, 0.14, 0.125]), ball([0, 1.685, 0.1], [0.085, 0.06, 0.08]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.18, 1.56, -0.13], [0.18, 1.98, 0.25], 0.043)], ['pele', strand([[0, 1.8, 0.175], [0, 1.77, 0.25], [0, 1.72, 0.275], [0, 1.695, 0.255]], [0.014, 0.024, 0.024, 0.012], 6, 7)], ['pele', gem([0.012, 0.012, 0.01], [0.02, 1.757, 0.268], 5, 4)],
    ['boca', gem([0.062, 0.022, 0.02], [0, 1.665, 0.163], 10, 5)], ['dente', facets(new THREE.BoxGeometry(0.02, 0.024, 0.012)).translate(0.018, 1.672, 0.179)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.041, 0.041, 0.022], [s * 0.052, 1.8, 0.163])], ['iris', gem([0.018, 0.018, 0.009], [s * 0.048, 1.798, 0.183], 9, 6)], ['pupila', gem([0.009, 0.01, 0.005], [s * 0.048, 1.798, 0.19], 7, 5)], ['mascara', gem([0.043, 0.02, 0.024], [s * 0.052, 1.824, 0.162], 9, 4)],
      ['cabelo', strand([[s * 0.018, 1.848, 0.18], [s * 0.06, 1.872, 0.17], [s * 0.115, 1.835, 0.13]], [0.01, 0.014, 0.004], 5, 5)], ['pele', gem([0.02, 0.045, 0.028], [s * 0.124, 1.765, 0.05], 7, 5)], ['botao', gem([0.014, 0.014, 0.014], [s * 0.13, 1.71, 0.055], 6, 4)],
    ]),
    // The mask, pushed up when somebody made a noise.
    ['mascara', sheet((u, w) => { const a = (u - 0.5) * 2.3, r = 0.139; return [Math.sin(a) * r, 1.895 + (w - 0.5) * (0.07 + 0.02 * Math.cos(a * 4)) , 0.052 + Math.cos(a) * r * 0.95 - (w - 0.5) * -0.03]; }, 18, 3, 0.012)], ['claro', bare(new THREE.TorusGeometry(0.14, 0.008, 4, 22).rotateX(Math.PI / 2 - 0.08)).translate(0, 1.895, 0.045)],
  ]);
  part('mandibula', [['pele', gem([0.05, 0.035, 0.045], [0, 1.632, 0.14], 10, 6)], ['dente', facets(new THREE.BoxGeometry(0.018, 0.02, 0.012)).translate(-0.02, 1.656, 0.172)], ['cabelo', strand([[0.02, 1.61, 0.178], [0.026, 1.585, 0.196]], [0.004, 0.001], 3, 2)]]);
  // Curlers all over, and what got out of them.
  const curls: Piece[] = [['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.79, 0.03], [0.142, 0.158, 0.145])(x, y, z), z - 0.09 - (y - 1.86) * 0.9), [-0.21, 1.57, -0.18], [0.21, 2.01, 0.2], 0.056)]];
  for (const [x, y, z, turn] of [[0, 1.975, 0.05, 0], [0.095, 1.93, 0.02, 0.7], [-0.095, 1.93, 0.02, -0.7], [0, 1.95, -0.065, 0], [0.13, 1.82, -0.04, 1.3], [-0.13, 1.82, -0.04, -1.3], [0.055, 1.85, -0.125, 0.3], [-0.055, 1.85, -0.125, -0.3]] as const) {
    const at = (g: THREE.BufferGeometry) => g.rotateZ(-turn).translate(x, y, z);
    curls.push(['bobe', at(bare(new THREE.CylinderGeometry(0.036, 0.036, 0.095, 10).rotateZ(Math.PI / 2)))], ['cabelo', at(bare(new THREE.CylinderGeometry(0.043, 0.043, 0.05, 10).rotateZ(Math.PI / 2)))]);
  }
  for (let i = 0; i < 9; i++) { const a = 2.0 + i * 0.29, x = Math.sin(a) * 0.13, z = 0.03 + Math.cos(a) * 0.13, w = 1 + roll() * 0.9; curls.push(['cabelo', strand([[x, 1.72, z], [x * 1.2 * w, 1.64, z * 1.25], [x * 1.45 * w, 1.6 + roll() * 0.06, z * 1.5]], [0.022, 0.016, 0.001], 4, 4)]); }
  part('juba', curls);

  const band = (y: number, r: number, at: (y: number) => [number, number]): Piece => { const [x, z] = at(y); return ['claro', bare(new THREE.TorusGeometry(r, 0.012, 4, 14).rotateX(Math.PI / 2)).translate(x, y, z)]; };
  const upper = (): Piece[] => [['pijama', skinOver(melt(0.03, ball([0.2, 1.43, 0.01], [0.075, 0.075, 0.075]), limb([0.21, 1.43, 0.02], [0.34, 1.12, 0], 0.056, 0.045)), [0.05, 1.0, -0.13], [0.46, 1.56, 0.15], 0.052)]];
  const lower = (): Piece[] => [
    ['pijama', strand([[0.34, 1.14, 0], [0.385, 0.9, 0.03]], [0.046, 0.058], 9, 3)], band(0.905, 0.056, () => [0.383, 0.03]), ['pele', strand([[0.38, 0.95, 0.025], [0.405, 0.8, 0.045]], [0.028, 0.024], 7, 2)], ['pele', gem([0.028, 0.05, 0.042], [0.41, 0.765, 0.05], 8, 6)],
    // Fingers as long as spoons, with nails to match.
    ...[-1.5, -0.5, 0.5, 1.5].flatMap((i): Piece[] => [['pele', strand([[0.412, 0.74, 0.05 + i * 0.019], [0.432, 0.65, 0.06 + i * 0.032], [0.422, 0.57, 0.075 + i * 0.037]], [0.012, 0.012, 0.009], 5, 5)], ['unha', strand([[0.423, 0.578, 0.074 + i * 0.037], [0.41, 0.52, 0.086 + i * 0.04]], [0.011, 0.001], 4, 3)]]), ['pele', strand([[0.4, 0.77, 0.085], [0.385, 0.72, 0.125], [0.38, 0.66, 0.135]], [0.013, 0.012, 0.009], 5, 4)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['pijama', strand([[0.085, 0.98, 0], [0.105, 0.76, 0.01], [0.12, 0.54, 0.02]], [0.082, 0.07, 0.056], 10, 5)]];
  const shin = (): Piece[] => [
    ['pijama', strand([[0.12, 0.56, 0.02], [0.12, 0.38, 0.0], [0.12, 0.22, 0.0]], [0.056, 0.055, 0.066], 10, 5)], band(0.225, 0.064, () => [0.12, 0]), ['pele', strand([[0.12, 0.26, 0], [0.12, 0.13, 0]], [0.03, 0.032], 7, 2)], ['pele', gem([0.05, 0.04, 0.115], [0.122, 0.125, 0.07], 9, 6)],
    ...[-1, 0, 1].map((i): Piece => ['unha', gem([0.012, 0.008, 0.012], [0.122 + i * 0.028, 0.14, 0.175 - Math.abs(i) * 0.012], 5, 3)]),
    // The clogs: a slab of wood with a heel like a hammer.
    ['madeira', facets(new THREE.CylinderGeometry(1, 0.94, 0.035, 14)).scale(0.082, 1, 0.175).translate(0.122, 0.082, 0.055)], ['madeira', facets(new THREE.BoxGeometry(0.115, 0.075, 0.085)).translate(0.122, 0.0375, -0.055)], ['madeira', facets(new THREE.BoxGeometry(0.125, 0.06, 0.06)).translate(0.122, 0.03, 0.125)],
    ['couro', sheet((u, w) => { const a = (u - 0.5) * Math.PI; return [0.122 + Math.sin(a) * 0.076, 0.095 + Math.cos(a) * 0.085, 0.045 + w * 0.085]; }, 10, 1, 0.014)], ['botao', gem([0.012, 0.012, 0.012], [0.122, 0.187, 0.09], 6, 4)],
  ];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** Roof tiles in a pile, 2.6 m wide, with the top at the origin. */
export function buildTiles() {
  const { model, part } = assemble('Telhas', LOOKS, { quadril: [0, 0, 0] }), roll = dice(7), pieces: Piece[] = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
    const tile = new THREE.CylinderGeometry(0.29, 0.32, 1.25 - row * 0.15, 8, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateY((row % 2) * Math.PI / 2 + (roll() - 0.5) * 0.3);
    const u = (i - 2) * (0.5 - row * 0.06), v = (roll() - 0.5) * 0.4;
    pieces.push([roll() > 0.5 ? 'telha' : 'telha2', facets(tile).translate(row % 2 ? v : u, -0.3 - row * 0.26, row % 2 ? u : v)]);
  }
  part('quadril', pieces);
  return model;
}
