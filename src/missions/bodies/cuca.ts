// Cuca, made in code like thrym.ts until her sculpted model is ready. The one who puts the world to sleep, and cannot sleep: a very old lady alligator in a nightgown and nightcap, sitting in a bed that floats on a cloud, with the last minute of the day tight in her hand. Our own drawing, with nothing of the one on television.
import * as THREE from 'three';
import { assemble, ball, bare, dice, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0x6d8f4a, 0.75, 0], barriga: [0xc9cf92, 0.75, 0], olheira: [0x4b3a63, 0.8, 0], olho: [0xfff2d6, 0.15, 0, 0.4], iris: [0xd9902a, 0.2, 0, 0.7], pupila: [0x161016, 0.1, 0], boca: [0x6a2436, 0.5, 0], dente: [0xfff3d6, 0.3, 0], garra: [0xe9dcb8, 0.4, 0],
  camisola: [0xb9a2dc, 0.9, 0], renda: [0xf6efff, 0.9, 0], touca: [0x8a6cc4, 0.9, 0], colcha: [0x5a4a9c, 0.95, 0], retalho: [0xd98aa8, 0.95, 0], retalho2: [0x7fb7c9, 0.95, 0], lencol: [0xf3ecdf, 0.9, 0], madeira: [0x7a4a30, 0.6, 0], lua: [0xffe08a, 0.4, 0, 1.5],
  nuvem: [0xcfc4ee, 1, 0], pantufa: [0xf09ac0, 0.95, 0], minuto: [0xffb52e, 0.25, 0, 7], vermelho: [0xd8392e, 0.35, 0.2], latao: [0xe0a83c, 0.28, 0.9], mostrador: [0xfff6dc, 0.4, 0, 1.2],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.5, 0], tronco: [0, 0.72, -0.42], cabeca: [0, 1.36, -0.34], mandibula: [0, 1.42, -0.2], sono: [0, 1.36, -0.34], 'braco-e': [0.24, 1.18, -0.38], 'antebraco-e': [0.42, 0.94, -0.2],
};
const gem = (r: Point, at: Point, wide = 11, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall).rotateX(Math.PI / 2)).scale(...r).translate(...at);
const box = (w: number, h: number, d: number, at: Point) => bare(new THREE.BoxGeometry(w, h, d)).translate(...at);

export function buildCuca() {
  const { model, part, other } = assemble('Cuca', LOOKS, JOINTS), roll = dice(47);

  // --- The bed, on its cloud. ---
  const puffs: [Point, number][] = [[[0, 0.2, 0], 0.42], [[0.45, 0.2, 0.5], 0.27], [[-0.5, 0.19, 0.42], 0.3], [[0.52, 0.22, -0.35], 0.31], [[-0.48, 0.21, -0.45], 0.28], [[0.05, 0.17, 0.78], 0.25], [[-0.05, 0.19, -0.75], 0.27], [[0.74, 0.17, 0.08], 0.19], [[-0.74, 0.17, 0.0], 0.2]];
  const cloud = skinOver(melt(0.1, ...puffs.map(([at, r]) => ball(at, [r, r * 0.66, r]))), [-1.05, -0.12, -1.12], [1.05, 0.62, 1.12], 0.12).translate(0, 0.05, 0);
  // The quilt: over her knees and down the sides, in patches.
  const lap = (x: number, z: number) => 0.638 + 0.13 * Math.exp(-(((Math.abs(x) - 0.17) / 0.13) ** 2)) * Math.max(0, Math.min(1, (z + 0.42) * 3)) * (1 - Math.max(0, z - 0.45) * 1.1);
  const quilt = (u0: number, u1: number, v0: number, v1: number, out: number) => sheet((u, v) => {
    const s = (u0 + (u1 - u0) * u) * 2 - 1, z = -0.32 + (v0 + (v1 - v0) * v) * 1.155, x = Math.max(-1, Math.min(1, s * 1.35)) * 0.6, over = Math.max(0, Math.abs(s) - 0.74) / 0.26;
    return [x + Math.sign(s) * over * 0.035 + Math.sign(s) * out * over, lap(x, z) - over * 0.26 + out * (1 - over) + Math.sin(z * 14) * 0.012 * over, z];
  }, Math.max(2, Math.round(16 * (u1 - u0))), Math.max(2, Math.round(9 * (v1 - v0))), 0.02);
  const patches: Piece[] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) patches.push([(i + j * 3) % 4 ? 'retalho2' : 'retalho', quilt(i / 6 + 0.012, (i + 1) / 6 - 0.012, j / 4 + 0.02, (j + 1) / 4 - 0.02, 0.022)]);
  const pillow = (at: Point, r: Point, tilt: number): Piece => ['lencol', bare(new THREE.SphereGeometry(1, 10, 7)).scale(...r).rotateX(tilt).translate(...at)];
  const board = (z: number, tall: number): Piece[] => [['madeira', box(1.18, tall, 0.07, [0, 0.38 + tall / 2, z])], ...[1, -1].map((s): Piece => ['madeira', bare(new THREE.CylinderGeometry(0.05, 0.055, tall + 0.22, 8)).translate(s * 0.62, 0.36 + tall / 2, z)]), ...[1, -1].map((s): Piece => ['latao', gem([0.065, 0.065, 0.065], [s * 0.62, 0.5 + tall, z], 8, 6)])];
  part('quadril', [
    ['nuvem', cloud], ['madeira', box(1.2, 0.13, 1.74, [0, 0.42, 0])], ['lencol', box(1.12, 0.15, 1.66, [0, 0.545, 0])], ['colcha', quilt(0, 1, 0, 1, 0)], ...patches,
    ...board(-0.88, 0.98), ...board(0.88, 0.22), ['madeira', strand([[-0.58, 1.34, -0.88], [-0.3, 1.5, -0.88], [0, 1.56, -0.88], [0.3, 1.5, -0.88], [0.58, 1.34, -0.88]], [0.05, 0.05, 0.05, 0.05, 0.05], 6, 10)],
    ['lua', strand([[0.34, 1.42, -0.83], [0.24, 1.36, -0.83], [0.24, 1.22, -0.83], [0.36, 1.16, -0.83]], [0, 0.04, 0.04, 0], 6, 9)],
    pillow([0, 0.84, -0.72], [0.42, 0.24, 0.12], -0.25), pillow([-0.36, 0.76, -0.66], [0.22, 0.16, 0.1], -0.5), pillow([0.38, 0.75, -0.64], [0.21, 0.15, 0.1], -0.5),
    // Slippers that stick out of the quilt.
    ...[1, -1].flatMap((s): Piece[] => [['pantufa', gem([0.1, 0.15, 0.09], [s * 0.18, 0.8, 0.8], 10, 6)], ['pantufa', gem([0.03, 0.06, 0.02], [s * 0.18 - 0.05, 0.96, 0.78], 6, 4)], ['pantufa', gem([0.03, 0.06, 0.02], [s * 0.18 + 0.05, 0.96, 0.78], 6, 4)], ['pupila', gem([0.012, 0.014, 0.01], [s * 0.18 - 0.035, 0.85, 0.885], 5, 4)], ['pupila', gem([0.012, 0.014, 0.01], [s * 0.18 + 0.035, 0.85, 0.885], 5, 4)]]),
  ]);

  // --- The nightgown, with a lace collar. ---
  const gown = skinOver(melt(0.1, ball([0, 0.84, -0.42], [0.3, 0.26, 0.24]), limb([0, 0.9, -0.42], [0, 1.2, -0.4], 0.24, 0.16), limb([-0.17, 1.16, -0.4], [0.17, 1.16, -0.4], 0.11)), [-0.42, 0.52, -0.76], [0.42, 1.38, -0.08], 0.075);
  part('tronco', [
    ['camisola', gown], ['barriga', strand([[0, 1.18, -0.38], [0, 1.32, -0.36], [0, 1.42, -0.34]], [0.115, 0.1, 0.1], 9, 4)],
    ...Array.from({ length: 13 }, (_, i): Piece => { const a = (i / 13) * Math.PI * 2; return ['renda', gem([0.05, 0.022, 0.05], [Math.sin(a) * 0.155, 1.235 - Math.cos(a) * 0.03, -0.38 + Math.cos(a) * 0.15], 6, 4)]; }),
    ...[0, 1, 2].map((i): Piece => ['renda', gem([0.018, 0.018, 0.012], [0, 1.1 - i * 0.09, -0.185 + i * 0.012], 6, 4)]),
  ]);

  // --- The head: a long tired snout under a cap that has seen better nights. ---
  const skull = skinOver(melt(0.07, ball([0, 1.52, -0.34], [0.21, 0.18, 0.2]), limb([0, 1.49, -0.25], [0, 1.45, 0.14], 0.13, 0.085), ball([0.05, 1.475, 0.17], [0.055, 0.05, 0.055]), ball([-0.05, 1.475, 0.17], [0.055, 0.05, 0.055]), ball([0.105, 1.64, -0.22], [0.095, 0.095, 0.09]), ball([-0.105, 1.64, -0.22], [0.095, 0.095, 0.09])), [-0.32, 1.26, -0.62], [0.32, 1.8, 0.3], 0.052);
  const cap = (at: number): Point => [[0, 1.66, -0.4], [0.02, 1.86, -0.46], [0.14, 2.0, -0.46], [0.3, 1.97, -0.4], [0.38, 1.82, -0.34]][at] as Point;
  const lid = (s: number, low: number): Piece => ['olheira', bare(new THREE.SphereGeometry(1, 11, 6, 0, Math.PI * 2, 0, Math.PI * low)).scale(0.083, 0.083, 0.07).rotateX(0.42).translate(s * 0.108, 1.655, -0.172)];
  part('cabeca', [
    ['pele', skull],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.075, 0.075, 0.062], [s * 0.108, 1.655, -0.172], 12, 7)], ['iris', gem([0.034, 0.036, 0.014], [s * 0.1, 1.635, -0.116], 9, 5)], ['pupila', gem([0.012, 0.028, 0.008], [s * 0.1, 1.635, -0.104], 7, 4)], lid(s, 0.42),
      ['olheira', strand([[s * 0.03, 1.6, -0.105], [s * 0.1, 1.565, -0.09], [s * 0.18, 1.6, -0.135]], [0.012, 0.026, 0.01], 5, 6)], // two nights and seven years of rings
      ['pupila', gem([0.016, 0.01, 0.014], [s * 0.045, 1.515, 0.205], 6, 4)],
      ...[0, 1, 2, 3].map((i): Piece => ['dente', strand([[s * (0.115 - i * 0.012), 1.41, -0.1 + i * 0.075], [s * (0.12 - i * 0.012), 1.355, -0.095 + i * 0.075]], [0.017, 0], 4, 2, false)]),
      ['touca', gem([0.05, 0.05, 0.05], [s * 0.2, 1.62, -0.42], 6, 5)],
    ]),
    // Bumps down the snout.
    ...Array.from({ length: 6 }, (_, i): Piece => ['pele', gem([0.022, 0.018, 0.026], [(i % 2 ? 1 : -1) * (0.03 + roll(0, 0.015)), 1.585 - i * 0.013, -0.07 + i * 0.04], 6, 4)]),
    ['touca', strand([0, 1, 2, 3, 4].map(cap), [0.235, 0.17, 0.11, 0.075, 0.03], 11, 14)], ['renda', strand(Array.from({ length: 11 }, (_, i): Point => { const a = (i / 10) * Math.PI * 2; return [Math.sin(a) * 0.235, 1.685 + Math.cos(a) * 0.055, -0.38 - Math.cos(a) * -0.19]; }), Array(11).fill(0.038), 6, 22, false)],
    ['renda', gem([0.065, 0.065, 0.065], [0.395, 1.775, -0.33], 8, 6)],
  ]);
  part('mandibula', [
    ['barriga', skinOver(melt(0.05, limb([0, 1.4, -0.26], [0, 1.365, 0.1], 0.105, 0.065), ball([0, 1.36, 0.12], [0.075, 0.045, 0.07])), [-0.2, 1.2, -0.46], [0.2, 1.54, 0.28], 0.06)],
    ['boca', gem([0.085, 0.012, 0.19], [0, 1.425, -0.03], 9, 5)], ...[1, -1].flatMap((s) => [0, 1, 2].map((i): Piece => ['dente', strand([[s * (0.09 - i * 0.01), 1.4, -0.05 + i * 0.075], [s * (0.095 - i * 0.01), 1.45, -0.045 + i * 0.075]], [0.014, 0], 4, 2, false)])),
  ]);
  // Eyes shut at last.
  part('sono', [1, -1].flatMap((s): Piece[] => [['pele', gem([0.086, 0.086, 0.074], [s * 0.108, 1.655, -0.17], 11, 7)], ['pupila', strand([[s * 0.04, 1.63, -0.105], [s * 0.105, 1.605, -0.088], [s * 0.17, 1.63, -0.118]], [0.006, 0.01, 0.006], 4, 6)]]));

  // --- Wide sleeves, thin arms. ---
  const upper = (): Piece[] => [['camisola', skinOver(limb([0.2, 1.17, -0.39], [0.42, 0.94, -0.2], 0.085, 0.115), [0.04, 0.76, -0.56], [0.6, 1.32, -0.02], 0.075)]];
  const lower = (): Piece[] => [['camisola', strand([[0.41, 0.95, -0.21], [0.45, 0.9, -0.08], [0.45, 0.875, 0.0]], [0.095, 0.12, 0.13], 10, 5, false)], ['renda', strand(Array.from({ length: 9 }, (_, i): Point => { const a = (i / 8) * Math.PI * 2; return [0.45 + Math.cos(a) * 0.125, 0.875 + Math.sin(a) * 0.125, 0.0]; }), Array(9).fill(0.022), 5, 16, false)],
    ['pele', strand([[0.44, 0.9, -0.08], [0.46, 0.87, 0.06], [0.45, 0.86, 0.14]], [0.055, 0.05, 0.06], 8, 5)], ...[-1, 0, 1].flatMap((i): Piece[] => [['pele', strand([[0.45 + i * 0.035, 0.86, 0.15], [0.45 + i * 0.05, 0.85, 0.22], [0.45 + i * 0.05, 0.825, 0.265]], [0.026, 0.024, 0.017], 5, 4)], ['garra', strand([[0.45 + i * 0.05, 0.828, 0.258], [0.45 + i * 0.05, 0.8, 0.29]], [0.015, 0], 5, 2, false)]])];
  part('braco-e', upper()); part('braco-d', other(upper()));
  part('antebraco-e', lower());
  // The last minute of the day: the hand of a clock, and it shines.
  part('antebraco-d', [...other(lower()), ['minuto', strand([[-0.45, 0.66, 0.2], [-0.45, 0.9, 0.23], [-0.45, 1.14, 0.25], [-0.45, 1.32, 0.265]], [0.022, 0.026, 0.055, 0], 5, 8)], ['minuto', gem([0.04, 0.04, 0.025], [-0.45, 0.68, 0.2], 8, 5)]]);
  return model;
}

/** An alarm clock in a very bad mood, about a metre wide, around the origin. */
export function buildAlarm() {
  const { model, part } = assemble('Cuca', LOOKS, { quadril: [0, 0, 0] });
  const lay = (g: THREE.BufferGeometry) => bare(g);
  part('quadril', [
    ['vermelho', lay(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18).rotateX(Math.PI / 2))], ['latao', lay(new THREE.TorusGeometry(0.4, 0.045, 6, 18).translate(0, 0, 0.15))], ['mostrador', lay(new THREE.CylinderGeometry(0.36, 0.36, 0.34, 18).rotateX(Math.PI / 2))],
    ...Array.from({ length: 12 }, (_, i): Piece => { const a = (i / 12) * Math.PI * 2; return ['pupila', box(0.025, i % 3 ? 0.04 : 0.08, 0.01, [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0.175])]; }),
    // Eyes with an angry brow, and the hands at 5:47 for a moustache.
    ...[1, -1].flatMap((s): Piece[] => [['pupila', gem([0.04, 0.055, 0.02], [s * 0.11, 0.06, 0.18], 8, 5)], ['vermelho', strand([[s * 0.05, 0.12, 0.19], [s * 0.19, 0.18, 0.185]], [0.02, 0.026], 5, 2)],
      ['latao', bare(new THREE.SphereGeometry(0.19, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2)).rotateZ(-s * 0.55).translate(s * 0.27, 0.36, 0)], ['latao', strand([[s * 0.2, -0.36, 0], [s * 0.3, -0.54, 0]], [0.045, 0.06], 6, 2)]]),
    ['pupila', strand([[0, -0.05, 0.185], [-0.24, -0.02, 0.185]], [0.02, 0.006], 5, 2)], ['pupila', strand([[0, -0.05, 0.185], [0.15, -0.16, 0.185]], [0.022, 0.008], 5, 2)],
    ['latao', strand([[0, 0.4, 0], [0, 0.6, 0]], [0.02, 0.02], 5, 2)], ['latao', gem([0.07, 0.05, 0.05], [0, 0.62, 0], 8, 5)],
  ]);
  return model;
}
