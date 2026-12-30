// The Old Lady of the Iron Wood, made in code like thrym.ts until her sculpted model is ready. The mother of the giant wolves: grey hair down to the floor, knitting needles as tall as lamp posts, and a shawl of chain mail to which everything made of iron comes and stays.
// `xale` is hidden while she is dizzy; `flor` grows in the pot on her belt only at the end. The wool on her belt holds the lantern of lead.
import * as THREE from 'three';
import { assemble, ball, bare, carve, dice, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xc7a893, 0.75, 0], cabelo: [0xb4bac4, 0.85, 0], vestido: [0x2f4a4a, 0.92, 0], avental: [0x7d3a3a, 0.9, 0], malha: [0x858e9c, 0.42, 0.8], ferro: [0x4a525e, 0.45, 0.85], ferrugem: [0x9a4f28, 0.85, 0.3],
  olho: [0xfffbee, 0.12, 0, 0.5], pupila: [0x2a3a44, 0.1, 0], boca: [0x6a2a2c, 0.6, 0], chumbo: [0x3d424c, 0.55, 0.6], sol: [0xffa01e, 0.4, 0, 3.4], folha: [0x3f8a45, 0.7, 0], petala: [0xffd23e, 0.5, 0, 0.9], terra: [0x3a2618, 1, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.72, 0], tronco: [0, 0.8, 0], xale: [0, 1.28, 0], cabeca: [0, 1.42, 0.12], trancas: [0, 1.62, -0.06], vaso: [0.24, 0.84, 0.26], flor: [0.24, 0.84, 0.26],
  'braco-e': [0.27, 1.27, 0.02], 'antebraco-e': [0.42, 1.0, 0.06], 'coxa-e': [0.13, 0.6, 0], 'canela-e': [0.14, 0.32, 0],
};

export function buildVelha() {
  const { model, part, other } = assemble('Velha', LOOKS, JOINTS), roll = dice(23);
  const gem = (r: Point, at: Point, wide = 12, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

  // --- A skirt that has swept the floor of that wood for a very long time, and the apron over it. ---
  const bell = (v: number, a: number) => (0.2 + Math.sin(v * 1.5) * 0.24) * (1 + Math.sin(a * 9) * 0.06 * v);
  part('quadril', [
    ['vestido', sheet((u, v) => { const a = u * Math.PI * 2, r = bell(v, a); return [Math.sin(a) * r, 0.86 - v * 0.78, Math.cos(a) * r * 0.92]; }, 30, 5, 0.012)],
    ['avental', sheet((u, v) => { const a = (u - 0.5) * 1.35, r = bell(v * 0.84, a) + 0.018; return [Math.sin(a) * r, 0.87 - v * 0.62, Math.cos(a) * r * 0.92]; }, 9, 5, 0.008)],
    ['ferro', bare(new THREE.TorusGeometry(0.215, 0.022, 5, 22).rotateX(Math.PI / 2).scale(1, 1.2, 0.95)).translate(0, 0.845, 0)],
    // The lantern, on the other side of the belt from the pot.
    ['ferro', strand([[-0.22, 0.84, 0.1], [-0.31, 0.78, 0.2]], [0.012, 0.012], 5, 3)],
    ['chumbo', bare(new THREE.CylinderGeometry(0.075, 0.085, 0.035, 8)).translate(-0.33, 0.55, 0.24)], ['sol', bare(new THREE.CylinderGeometry(0.052, 0.056, 0.14, 8)).translate(-0.33, 0.635, 0.24)],
    ...Array.from({ length: 6 }, (_, i): Piece => ['chumbo', bare(new THREE.BoxGeometry(0.046, 0.145, 0.02)).translate(0, 0, 0.058).rotateY((i / 6) * Math.PI * 2).translate(-0.33, 0.635, 0.24)]),
    ['chumbo', bare(new THREE.ConeGeometry(0.09, 0.07, 8)).translate(-0.33, 0.74, 0.24)],
  ]);
  part('tronco', [
    ['vestido', skinOver(melt(0.1, ball([0, 0.95, 0], [0.24, 0.2, 0.2]), ball([0, 1.16, 0.0], [0.27, 0.2, 0.2]), limb([-0.22, 1.28, 0.0], [0.22, 1.28, 0.0], 0.1), limb([0, 1.28, 0], [0, 1.42, 0.1], 0.09, 0.07)), [-0.4, 0.7, -0.32], [0.4, 1.54, 0.32], 0.062)],
    ['avental', sheet((u, v) => { const x = (u - 0.5) * 0.3; return [x, 1.2 - v * 0.35, 0.222 + Math.sin(v * 2.4) * 0.012 - x * x * 1.6]; }, 6, 4, 0.008)],
    ...[0, 1, 2].map((i): Piece => ['ferro', gem([0.018, 0.018, 0.012], [0, 1.15 - i * 0.09, 0.242], 7, 5)]),
  ]);

  // --- The pot, watered every day for nothing. ---
  part('vaso', [
    ['ferro', bare(new THREE.CylinderGeometry(0.085, 0.058, 0.13, 10)).translate(0.29, 0.82, 0.29)], ['ferrugem', bare(new THREE.TorusGeometry(0.086, 0.014, 5, 12).rotateX(Math.PI / 2)).translate(0.29, 0.885, 0.29)], ['terra', bare(new THREE.CylinderGeometry(0.076, 0.076, 0.012, 10)).translate(0.29, 0.886, 0.29)],
  ]);
  part('flor', [
    ['folha', strand([[0.29, 0.885, 0.29], [0.3, 0.98, 0.3], [0.285, 1.08, 0.31]], [0.009, 0.008, 0.007], 5, 5)], ['ferrugem', gem([0.026, 0.026, 0.02], [0.285, 1.09, 0.33], 8, 6)],
    ...[1, -1].map((s): Piece => ['folha', gem([0.045, 0.012, 0.02], [0.295 + s * 0.045, 0.95 + s * 0.015, 0.3], 7, 4)]),
    ...Array.from({ length: 7 }, (_, i): Piece => { const a = (i / 7) * Math.PI * 2; return ['petala', bare(new THREE.SphereGeometry(1, 7, 5)).scale(0.024, 0.044, 0.01).translate(0, 0.055, 0).rotateZ(a).translate(0.285, 1.09, 0.32)]; }),
  ]);

  // --- The shawl: rings upon rings, and what came to it on its own. ---
  const drape = (u: number, v: number): Point => {
    const a = (u - 0.5) * Math.PI * 1.86 + Math.PI, r = 0.13 + Math.sin(v * 1.45) * 0.32, point = Math.max(0, -Math.cos(a)) * 0.2 * v; // pointed at the back
    return [Math.sin(a) * r * 1.12 * (1 + Math.sin(u * 40) * 0.03 * v), 1.42 - v * 0.36 - point, Math.cos(a) * r * 0.86 + 0.015];
  };
  const stuck = (u: number, v: number, out = 0.03): Point => { const [x, y, z] = drape(u, v), l = Math.hypot(x, z) || 1; return [x + (x / l) * out, y, z + (z / l) * out]; };
  const facing = (g: THREE.BufferGeometry, at: Point, spin: number) => bare(g).rotateZ(spin).rotateY(Math.atan2(at[0], at[2])).translate(...at);
  part('xale', [
    ['malha', sheet(drape, 26, 6, 0.022)],
    ...Array.from({ length: 19 }, (_, i): Piece => { const p = drape((i + 0.5) / 19, 1); return ['malha', strand([p, [p[0] * 1.02, p[1] - 0.06, p[2] * 1.02], [p[0] * 1.0, p[1] - 0.11, p[2]]], [0.013, 0.015, 0.007], 4, 3)]; }),
    ['ferro', facing(new THREE.TorusGeometry(0.052, 0.014, 5, 12, 4.6), stuck(0.3, 0.72), 2.4)], // a horseshoe
    ['ferro', facing(new THREE.CylinderGeometry(0.085, 0.07, 0.03, 12).rotateX(Math.PI / 2), stuck(0.68, 0.66), 0)], ['ferro', facing(new THREE.BoxGeometry(0.03, 0.17, 0.018).translate(0, 0.15, 0), stuck(0.68, 0.66), 0.7)], // a frying pan
    ['ferrugem', facing(new THREE.TorusGeometry(0.06, 0.026, 5, 8), stuck(0.5, 0.8), 0)], ['ferrugem', facing(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), stuck(0.42, 0.9), 0.5)],
    ...[[0.2, 0.62, 0.3], [0.83, 0.75, -0.5], [0.58, 0.5, 1.1]].flatMap(([u, v, turn]): Piece[] => { const at = stuck(u, v); return [['malha', facing(new THREE.BoxGeometry(0.014, 0.14, 0.01), at, turn)], ['malha', facing(new THREE.SphereGeometry(1, 7, 5).scale(0.024, 0.034, 0.009).translate(0, 0.085, 0), at, turn)]]; }), // spoons
    ['ferro', gem([0.05, 0.05, 0.022], [0, 1.29, 0.17], 10, 6)], ['sol', gem([0.02, 0.02, 0.012], [0, 1.29, 0.188], 7, 5)], // the brooch
  ]);

  // --- The head: a long nose, tired eyes and a smile that comes easily once there is a reason. ---
  const grin = limb([-0.05, 1.475, 0.275], [0.05, 1.475, 0.275], 0.02);
  const skull = melt(0.05, ball([0, 1.62, 0.1], [0.185, 0.2, 0.18]), ball([0, 1.5, 0.16], [0.13, 0.09, 0.12]), ball([0, 1.435, 0.215], [0.05, 0.045, 0.045]));
  part('cabeca', [
    ['pele', skinOver(carve(0.015, skull, grin), [-0.26, 1.34, -0.12], [0.26, 1.88, 0.36], 0.043)], ['boca', gem([0.06, 0.022, 0.03], [0, 1.475, 0.245], 9, 5)],
    ['pele', strand([[0, 1.63, 0.265], [0, 1.585, 0.34], [0, 1.535, 0.365], [0, 1.52, 0.31]], [0.026, 0.036, 0.042, 0.02], 7, 8)], ['pele', gem([0.014, 0.014, 0.012], [0.03, 1.56, 0.36], 6, 4)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['pele', gem([0.055, 0.045, 0.04], [s * 0.1, 1.54, 0.225], 9, 6)], ['pele', gem([0.024, 0.055, 0.035], [s * 0.185, 1.59, 0.09], 7, 5)],
      ['olho', gem([0.044, 0.042, 0.02], [s * 0.078, 1.64, 0.252])], ['pupila', gem([0.022, 0.025, 0.01], [s * 0.074, 1.635, 0.27], 9, 5)], ['olho', gem([0.007, 0.008, 0.005], [s * 0.074 + 0.009, 1.646, 0.278], 6, 4)],
      ['pele', gem([0.05, 0.018, 0.024], [s * 0.08, 1.672, 0.25], 9, 5)], ['pele', gem([0.046, 0.014, 0.02], [s * 0.08, 1.6, 0.25], 9, 5)], // heavy lids, and bags
      ['cabelo', strand([[s * 0.025, 1.71, 0.268], [s * 0.085, 1.735, 0.258], [s * 0.15, 1.69, 0.215]], [0.012, 0.017, 0.004], 5, 5)],
      ['ferro', strand([[s * 0.193, 1.54, 0.09], [s * 0.2, 1.5, 0.09]], [0.006, 0.006], 4, 2)], ['ferro', bare(new THREE.TorusGeometry(0.026, 0.008, 5, 10)).translate(s * 0.2, 1.475, 0.09)],
      // Hair from the parting over the ears.
      ...Array.from({ length: 4 }, (_, i): Piece => { const z = 0.2 - i * 0.075; return ['cabelo', strand([[s * 0.008, 1.825, z * 0.8 + 0.03], [s * 0.13, 1.785, z + 0.015], [s * 0.2, 1.67, z * 0.8], [s * 0.2, 1.52, z * 0.5 - 0.02], [s * 0.17, 1.38, z * 0.3 - 0.07]], [0.03, 0.05, 0.047, 0.042, 0.03], 5, 7)]; }),
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.63, 0.07], [0.2, 0.205, 0.2])(x, y, z), z - 0.06 - (y - 1.7) * 0.9), [-0.25, 1.38, -0.18], [0.25, 1.9, 0.24], 0.055)],
    ['cabelo', gem([0.11, 0.09, 0.1], [0, 1.86, 0.0], 12, 8)], ['ferro', bare(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 5).rotateZ(1.2)).translate(0, 1.875, 0.02)], // a bun, and the needle she can never find
  ]);
  part('trancas', Array.from({ length: 9 }, (_, i): Piece => { const x = (i - 4) * 0.055, end = roll(-0.03, 0.05); return ['cabelo', strand([[x * 0.8, 1.66, -0.08 - (1 - Math.abs(x) * 3) * 0.03], [x * 1.1, 1.38, -0.27], [x * 1.35, 0.95, -0.42 + Math.abs(x) * 0.2], [x * 1.6, 0.5, -0.47 + Math.abs(x) * 0.3], [x * 1.8 + end, 0.12 + Math.abs(end), -0.55 + Math.abs(x) * 0.4]], [0.04, 0.05, 0.05, 0.045, 0.004], 5, 10)]; }));

  // --- Long sleeves, long hands and the needles. ---
  const upper = (): Piece[] => [['vestido', skinOver(limb([0.26, 1.28, 0.01], [0.42, 1.0, 0.06], 0.095, 0.075), [0.12, 0.88, -0.13], [0.54, 1.42, 0.18], 0.068)]];
  const lower = (): Piece[] => [
    ['vestido', skinOver(limb([0.42, 1.0, 0.06], [0.45, 0.8, 0.19], 0.075, 0.095), [0.3, 0.66, -0.06], [0.58, 1.12, 0.32], 0.062)],
    ['pele', skinOver(melt(0.025, limb([0.45, 0.8, 0.19], [0.455, 0.72, 0.25], 0.04, 0.045), ball([0.455, 0.68, 0.28], [0.055, 0.055, 0.055])), [0.34, 0.58, 0.1], [0.56, 0.86, 0.38], 0.042)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.455 + i * 0.03, 0.68, 0.325], [0.455 + i * 0.032, 0.64, 0.34], [0.455 + i * 0.03, 0.615, 0.305]], [0.017, 0.017, 0.012], 5, 4)]),
    // A needle: from behind the hand, forwards and up.
    ['ferro', strand([[0.455, 0.5, 0.06], [0.455, 0.66, 0.3], [0.455, 1.1, 0.96], [0.455, 1.17, 1.065]], [0.02, 0.022, 0.019, 0], 6, 6)], ['ferrugem', gem([0.05, 0.05, 0.05], [0.455, 0.49, 0.045], 9, 6)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper()));
  part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['vestido', limbSkin([0.13, 0.6, 0], [0.14, 0.32, 0], 0.09, 0.07)]];
  const shin = (): Piece[] => [['ferro', skinOver(floorAt(0, melt(0.03, limb([0.14, 0.32, 0], [0.14, 0.1, 0], 0.06, 0.065), ball([0.145, 0.045, 0.09], [0.085, 0.07, 0.17]))), [0.02, -0.08, -0.12], [0.27, 0.42, 0.3], 0.06)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh()));
  part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
const limbSkin = (a: Point, b: Point, ra: number, rb: number) => skinOver(limb(a, b, ra, rb), [Math.min(a[0], b[0]) - 0.14, b[1] - 0.12, -0.14], [Math.max(a[0], b[0]) + 0.14, a[1] + 0.14, 0.14], 0.08);
