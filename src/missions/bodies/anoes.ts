// Fjalar and Galar, made in code like thrym.ts until their sculpted model is ready. One dwarf, twice: as wide as he is tall, with a braided beard, an apron and a honey spoon the size of an oar.
// What tells them apart: `gorro` and `aventalr` (red, Fjalar) or `panela` and `aventalz` (blue, Galar, with the pot on his head). The game shows one pair.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xd99a78, 0.7, 0], barba: [0xc8622a, 0.9, 0], camisa: [0xf1e4c6, 0.9, 0], calca: [0x4d3b34, 0.9, 0], bota: [0x3a261c, 0.6, 0], couro: [0x7c4a26, 0.6, 0], vermelho: [0xc4332f, 0.85, 0], azul: [0x2b63b8, 0.85, 0],
  madeira: [0x9a6636, 0.7, 0], mel: [0xffae1c, 0.12, 0, 0.5], cobre: [0xc9743a, 0.35, 0.85], ouro: [0xf2bd45, 0.3, 0.8], olho: [0xfffdf4, 0.2, 0], pupila: [0x17120f, 0.1, 0], boca: [0x6e2a26, 0.6, 0], dente: [0xfaf3df, 0.4, 0], pelo: [0xf3ead8, 0.95, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.62, 0], tronco: [0, 0.68, 0], cabeca: [0, 1.22, 0.06], juba: [0, 1.22, 0.2], gorro: [0, 1.5, 0.02], panela: [0, 1.5, 0.02], aventalr: [0, 1.0, 0.1], aventalz: [0, 1.0, 0.1],
  'braco-e': [0.4, 1.08, 0], 'antebraco-e': [0.58, 0.82, 0.02], 'coxa-e': [0.19, 0.56, 0], 'canela-e': [0.2, 0.32, 0.01],
};

export function buildAnoes() {
  const { model, part, other } = assemble('Anoes', LOOKS, JOINTS), roll = dice(71);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const ring = (r: number, thick: number, at: Point, turn = Math.PI / 2, sides = 5, steps = 18) => bare(new THREE.TorusGeometry(r, thick, sides, steps).rotateX(turn)).translate(...at);

  part('quadril', [['calca', skinOver(melt(0.06, ball([0, 0.64, 0], [0.37, 0.17, 0.3]), ball([0.19, 0.55, 0], [0.18, 0.14, 0.19]), ball([-0.19, 0.55, 0], [0.18, 0.14, 0.19])), [-0.52, 0.32, -0.42], [0.52, 0.9, 0.42], 0.09)]]);
  part('tronco', [
    ['camisa', skinOver(melt(0.1, ball([0, 0.86, 0.02], [0.42, 0.28, 0.36]), ball([0, 1.06, -0.01], [0.41, 0.2, 0.27])), [-0.56, 0.52, -0.46], [0.56, 1.34, 0.5], 0.1)],
    ['couro', bare(new THREE.CylinderGeometry(0.405, 0.4, 0.09, 28, 1, true)).scale(1, 1, 0.87).translate(0, 0.72, 0.01)], ['couro', bare(new THREE.TorusGeometry(0.4, 0.03, 6, 28).rotateX(Math.PI / 2)).scale(1, 1, 0.87).translate(0, 0.72, 0.01)],
    // Little bottles of words on the belt.
    ...[1, -1].flatMap((s): Piece[] => [0.95, 1.4].flatMap((a): Piece[] => { const x = s * Math.sin(a) * 0.44, z = Math.cos(a) * 0.39; return [['mel', gem([0.05, 0.07, 0.05], [x, 0.63, z], 8, 6)], ['madeira', bare(new THREE.CylinderGeometry(0.022, 0.026, 0.05, 7)).translate(x, 0.71, z)]]; })),
  ]);
  // --- The aprons: a bib, a skirt and a pocket. ---
  const apron = (stuff: 'vermelho' | 'azul'): Piece[] => [
    [stuff, sheet((u, w) => { const a = (u - 0.5) * 1.5, r = 1 + Math.sin(w * Math.PI) * 0.05; return [Math.sin(a) * 0.36 * r * (0.75 + w * 0.3), 1.2 - w * 0.5, 0.26 + Math.cos(a) * (0.03 + Math.sin(Math.min(1, w * 1.15) * Math.PI / 2) * 0.12)]; }, 8, 6, 0.02)],
    [stuff, sheet((u, w) => { const a = (u - 0.5) * 2.5; return [Math.sin(a) * (0.43 + w * 0.05), 0.74 - w * 0.42, Math.cos(a) * (0.375 + w * 0.05) + Math.sin(u * 19) * 0.012 * w]; }, 18, 4, 0.02)],
    ['pelo', sheet((u, w) => { const a = (u - 0.5) * 0.75; return [Math.sin(a) * 0.46, 0.63 - w * 0.17, Math.cos(a) * 0.4 + 0.025]; }, 4, 2, 0.014)], ['mel', gem([0.045, 0.05, 0.02], [0, 0.55, 0.432], 8, 6)],
  ];
  part('aventalr', apron('vermelho')); part('aventalz', apron('azul'));

  // --- The head: mostly nose, brows and beard. ---
  const skull = melt(0.05, ball([0, 1.4, 0.03], [0.235, 0.21, 0.215]), ball([0, 1.29, 0.08], [0.21, 0.14, 0.18]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.32, 1.1, -0.26], [0.32, 1.68, 0.34], 0.078)], ['pele', skinOver(ball([0, 1.375, 0.27], [0.075, 0.068, 0.08]), [-0.11, 1.28, 0.17], [0.11, 1.47, 0.37], 0.045)],
    ['boca', gem([0.095, 0.045, 0.03], [0, 1.25, 0.25])], ['dente', bare(new THREE.BoxGeometry(0.09, 0.022, 0.015)).translate(0, 1.274, 0.274)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.052, 0.052, 0.03], [s * 0.093, 1.445, 0.212])], ['pupila', gem([0.022, 0.025, 0.012], [s * 0.086, 1.442, 0.241], 8, 6)],
      ['barba', strand([[s * 0.02, 1.505, 0.245], [s * 0.1, 1.54, 0.25], [s * 0.19, 1.49, 0.19]], [0.016, 0.034, 0.01], 6, 8)],
      ['pele', gem([0.045, 0.065, 0.035], [s * 0.245, 1.4, 0.03], 8, 6)], ['barba', skinOver(limb([s * 0.215, 1.48, -0.02], [s * 0.2, 1.25, 0.03], 0.055, 0.075), [s > 0 ? 0.08 : -0.33, 1.1, -0.15], [s > 0 ? 0.33 : -0.08, 1.6, 0.17], 0.055)],
    ]), ['barba', skinOver(ball([0, 1.36, -0.09], [0.25, 0.235, 0.19]), [-0.38, 1.02, -0.4], [0.38, 1.7, 0.06], 0.095)],
  ]);
  const braid = (s: number): Point[] => [[s * 0.1, 1.17, 0.3], [s * 0.15, 1.0, 0.42], [s * 0.15, 0.83, 0.475], [s * 0.13, 0.7, 0.49]];
  part('juba', [
    ['barba', skinOver(melt(0.05, ball([0, 1.12, 0.24], [0.215, 0.13, 0.11]), ball([0, 0.99, 0.33], [0.13, 0.15, 0.08]), ball([0, 1.2, 0.17], [0.23, 0.06, 0.11])), [-0.32, 0.76, 0.0], [0.32, 1.32, 0.48], 0.07)],
    ...[1, -1].flatMap((s): Piece[] => [['barba', strand([[s * 0.01, 1.3, 0.31], [s * 0.1, 1.295, 0.32], [s * 0.2, 1.23, 0.28], [s * 0.25, 1.27, 0.24]], [0.02, 0.04, 0.026, 0.006], 6, 10)], ['barba', strand(braid(s), [0.055, 0.056, 0.05, 0.036], 6, 9)], ['ouro', ring(0.045, 0.016, [s * 0.133, 0.72, 0.49])], ['barba', gem([0.042, 0.06, 0.042], [s * 0.13, 0.655, 0.49], 8, 6)]]),
  ]);
  // --- Fjalar: a pointed cap, folded over. ---
  part('gorro', [['vermelho', skinOver(melt(0.05, ball([0, 1.56, 0.0], [0.24, 0.13, 0.23]), limb([0, 1.62, -0.02], [0.06, 1.86, -0.08], 0.16, 0.08), limb([0.06, 1.86, -0.08], [0.24, 1.86, -0.12], 0.075, 0.035)), [-0.33, 1.44, -0.32], [0.36, 2.0, 0.32], 0.075)], ['pelo', bare(new THREE.TorusGeometry(0.228, 0.048, 7, 22).rotateX(Math.PI / 2)).scale(1, 1, 0.96).translate(0, 1.54, 0.0)], ['pelo', gem([0.062, 0.062, 0.062], [0.285, 1.845, -0.13], 9, 7)]]);
  // --- Galar: the pot, upside down, handles and all, with honey still in it. ---
  part('panela', [
    ['cobre', bare(new THREE.CylinderGeometry(0.235, 0.255, 0.3, 22)).translate(0, 1.67, 0)], ['cobre', ring(0.256, 0.022, [0, 1.525, 0])], ['cobre', ring(0.233, 0.018, [0, 1.815, 0])], ['azul', bare(new THREE.CylinderGeometry(0.251, 0.256, 0.05, 22, 1, true)).translate(0, 1.6, 0)],
    ...[1, -1].map((s): Piece => ['cobre', strand([[s * 0.24, 1.72, 0.06], [s * 0.34, 1.7, 0.05], [s * 0.34, 1.7, -0.05], [s * 0.24, 1.72, -0.06]], [0.018, 0.02, 0.02, 0.018], 6, 8)]),
    ...[0.2, 0.75, -0.55, 2.4].map((a, i): Piece => ['mel', strand([[Math.sin(a) * 0.235, 1.825, Math.cos(a) * 0.235], [Math.sin(a) * 0.26, 1.77, Math.cos(a) * 0.26], [Math.sin(a) * 0.262, 1.66 - i * 0.02, Math.cos(a) * 0.262]], [0.035, 0.034, 0.028], 6, 5)]), ['mel', gem([0.2, 0.022, 0.2], [0, 1.822, 0], 14, 5)],
  ]);

  const upper = (): Piece[] => [['camisa', skinOver(melt(0.03, limb([0.36, 1.08, 0], [0.56, 0.84, 0.02], 0.145, 0.115)), [0.1, 0.62, -0.26], [0.78, 1.34, 0.26], 0.075)]];
  const lower = (): Piece[] => [
    ['camisa', skinOver(limb([0.57, 0.84, 0.02], [0.61, 0.76, 0.05], 0.12, 0.125), [0.36, 0.55, -0.18], [0.82, 1.05, 0.26], 0.07)], ['couro', ring(0.098, 0.026, [0.625, 0.7, 0.07], Math.PI / 2 - 0.2)],
    ['pele', skinOver(melt(0.03, limb([0.61, 0.74, 0.06], [0.64, 0.6, 0.1], 0.092, 0.075), ball([0.645, 0.54, 0.12], [0.075, 0.095, 0.1])), [0.48, 0.4, -0.04], [0.78, 0.86, 0.26], 0.055)], ['pele', strand([[0.6, 0.57, 0.19], [0.575, 0.51, 0.21], [0.6, 0.47, 0.18]], [0.033, 0.032, 0.02], 6, 4)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower());
  // The spoon, held upright, honey on it.
  const bowl = (r: number) => (x: number, y: number, z: number) => Math.max(ball([-0.645, 1.8, 0.2], [0.17, 0.24, 0.085])(x, y, z), -ball([-0.645, 1.8, 0.27], [0.135 * r, 0.2 * r, 0.08])(x, y, z));
  part('antebraco-d', [...other(lower()),
    ['madeira', strand([[-0.645, 0.08, 0.16], [-0.645, 0.54, 0.17], [-0.645, 1.1, 0.18], [-0.645, 1.6, 0.19]], [0.036, 0.033, 0.033, 0.05], 8, 12)], ['madeira', skinOver(bowl(1), [-0.86, 1.52, 0.08], [-0.43, 2.08, 0.32], 0.046)], ['mel', gem([0.12, 0.18, 0.028], [-0.645, 1.8, 0.236], 10, 6)],
    ...[-0.06, 0.03, 0.08].map((x, i): Piece => ['mel', strand([[-0.645 + x, 1.66, 0.27], [-0.645 + x, 1.56, 0.275], [-0.645 + x, 1.45 - i * 0.05 - roll() * 0.04, 0.262]], [0.032, 0.022, 0.028], 6, 5)]),
  ]);
  const thigh = (): Piece[] => [['calca', skinOver(limb([0.19, 0.56, 0], [0.2, 0.32, 0.01], 0.15, 0.125), [0, 0.14, -0.2], [0.4, 0.76, 0.2], 0.075)]];
  const shin = (): Piece[] => [['bota', skinOver(floorAt(0, melt(0.04, limb([0.2, 0.32, 0.01], [0.2, 0.1, 0.01], 0.125, 0.115), ball([0.205, 0.075, 0.12], [0.12, 0.1, 0.19]))), [-0.02, -0.12, -0.24], [0.44, 0.54, 0.42], 0.065)], ['pelo', ring(0.13, 0.036, [0.2, 0.33, 0.01])], ['ouro', facets(new THREE.BoxGeometry(0.08, 0.06, 0.02)).translate(0.203, 0.19, 0.142)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
