// Leppalúði, made in code until his sculpted model is ready: a huge sleepy man in striped pyjamas, sunk in a sofa with skis.
// The model is him standing in front of nothing, with the hips as high as the seat: the poses sit him down. `rolo` is the sofa. buildDrift() makes a heap of soft snow, with a flag so that it is seen on white ground.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { assemble, ball, bare, dice, floorAt, hoop, limb, melt, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pijama: [0x86b4e0, 0.9, 0], pele: [0xe7b492, 0.6, 0], nariz: [0xdf6b52, 0.45, 0], pelo: [0xb9b2a6, 0.9, 0], olho: [0xffffff, 0.2, 0, 0.2], pupila: [0x14181c, 0.1, 0], gorro: [0xc8393c, 0.9, 0], branco: [0xf7f4ee, 0.95, 0, 0.08], pantufa: [0x9a6bc0, 0.95, 0],
  sofa: [0x3f7d5a, 0.95, 0], almofada: [0xe8a33c, 0.95, 0], almofadb: [0xd9556b, 0.95, 0], madeira: [0x8a5a34, 0.6, 0], ferro: [0xc9d2da, 0.25, 0.8], batata: [0xb98a52, 0.85, 0], saco: [0xc7ab7c, 0.95, 0], boca: [0x7e2f33, 0.5, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.68, 0], rolo: [0, 0.68, 0], tronco: [0, 0.78, 0], cabeca: [0, 1.42, 0.05],
  'braco-e': [0.36, 1.3, 0], 'antebraco-e': [0.53, 1.0, 0.03], 'coxa-e': [0.19, 0.62, 0.02], 'canela-e': [0.21, 0.32, 0.04],
};

export function buildLeppa() {
  const { model, part, other } = assemble('Leppa', LOOKS, JOINTS), roll = dice(300);
  const gem = (r: Point, at: Point, wide = 9, tall = 6) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const box = (r: Point, at: Point, tilt = 0) => bare(new THREE.BoxGeometry(...r)).rotateX(tilt).translate(...at);

  part('quadril', [['pijama', skinOver(ball([0, 0.72, 0], [0.37, 0.2, 0.3]), [-0.52, 0.42, -0.46], [0.52, 1.02, 0.46], 0.1)]]);
  // --- All belly. ---
  const trunk = melt(0.1, ball([0, 0.96, 0.09], [0.42, 0.31, 0.38]), ball([0, 1.24, 0], [0.38, 0.24, 0.27]));
  part('tronco', [
    ['pijama', skinOver(trunk, [-0.62, 0.52, -0.46], [0.62, 1.62, 0.64], 0.105)],
    ...[0.86, 1.02, 1.18].map((y): Piece => { let z = 0.7; while (trunk(0, y, z) > 0) z -= 0.004; return ['branco', gem([0.028, 0.028, 0.014], [0, y, z], 7, 4)]; }),
    ['pele', gem([0.05, 0.028, 0.014], [0.012, 0.94, 0.47], 8, 5)], // one button is missing
    ['branco', strand([[-0.17, 1.44, -0.02], [-0.11, 1.4, 0.2], [0, 1.35, 0.265], [0.11, 1.4, 0.2], [0.17, 1.44, -0.02]], [0.045, 0.05, 0.03, 0.05, 0.045], 6, 9)],
  ]);
  const skull = melt(0.05, ball([0, 1.62, 0.06], [0.21, 0.2, 0.2]), ball([0, 1.5, 0.09], [0.21, 0.13, 0.17]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.36, 1.26, -0.28], [0.36, 1.94, 0.4], 0.088)], ['nariz', gem([0.075, 0.066, 0.08], [0, 1.585, 0.285], 10, 7)],
    // A beard that has not seen a comb in three hundred winters.
    ['pelo', skinOver(melt(0.05, ball([0, 1.42, 0.16], [0.2, 0.12, 0.13]), ball([0, 1.27, 0.24], [0.15, 0.14, 0.09])), [-0.32, 1.02, -0.06], [0.32, 1.64, 0.42], 0.092)],
    ...[-2, -1, 0, 1, 2].map((i): Piece => ['pelo', strand([[i * 0.055, 1.27, 0.28 - Math.abs(i) * 0.02], [i * 0.075, 1.15, 0.33 - Math.abs(i) * 0.025], [i * 0.07 + roll(-0.03, 0.03), 1.05 + Math.abs(i) * 0.035, 0.32]], [0.05, 0.04, 0.005], 5, 4)]),
    ['boca', gem([0.06, 0.03, 0.03], [0, 1.475, 0.262], 8, 5)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['pelo', strand([[s * 0.01, 1.53, 0.32], [s * 0.09, 1.52, 0.3], [s * 0.18, 1.46, 0.23], [s * 0.22, 1.4, 0.2]], [0.03, 0.042, 0.03, 0.005], 5, 6)], ['olho', gem([0.052, 0.045, 0.024], [s * 0.088, 1.665, 0.235])], ['pupila', gem([0.018, 0.018, 0.01], [s * 0.082, 1.652, 0.256], 7, 5)],
      ['pele', bare(new THREE.SphereGeometry(1, 9, 4, 0, 6.3, 0, 1.75)).scale(0.06, 0.052, 0.034).rotateX(0.32).translate(s * 0.088, 1.671, 0.232)], ['nariz', gem([0.04, 0.014, 0.012], [s * 0.088, 1.612, 0.238], 7, 4)], // heavy lids and bags under them
      ['pelo', strand([[s * 0.03, 1.735, 0.25], [s * 0.09, 1.755, 0.235], [s * 0.16, 1.72, 0.18]], [0.014, 0.026, 0.008], 5, 4)], ['pele', gem([0.036, 0.06, 0.042], [s * 0.225, 1.6, 0.04], 7, 5)],
    ]),
    ['gorro', skinOver((x, y, z) => Math.max(ball([0, 1.72, 0.0], [0.232, 0.2, 0.225])(x, y, z), 1.735 - y + z * 0.12), [-0.36, 1.58, -0.36], [0.36, 2.06, 0.36], 0.09)], ['branco', hoop([0, 1.745, 0.0], 0.225, 0.036, 0.1, 0.97, 15)],
    ['gorro', strand([[0, 1.84, -0.02], [-0.08, 1.96, -0.04], [-0.24, 1.94, -0.02], [-0.34, 1.76, 0.02], [-0.35, 1.62, 0.04]], [0.15, 0.11, 0.075, 0.045, 0.025], 8, 9)], ['branco', gem([0.056, 0.056, 0.056], [-0.35, 1.57, 0.045], 8, 6)],
  ]);
  const upper = (): Piece[] => [['pijama', skinOver(limb([0.35, 1.29, 0], [0.53, 1.0, 0.03], 0.135, 0.115), [0.06, 0.72, -0.28], [0.8, 1.58, 0.32], 0.095)]];
  const lower = (): Piece[] => [
    ['pijama', skinOver(limb([0.53, 1.0, 0.03], [0.62, 0.76, 0.09], 0.115, 0.115), [0.28, 0.48, -0.22], [0.9, 1.26, 0.36], 0.095)], ['branco', bare(new THREE.TorusGeometry(0.105, 0.024, 5, 12).rotateX(Math.PI / 2 - 0.2).rotateZ(0.35)).translate(0.63, 0.735, 0.095)],
    ['pele', gem([0.07, 0.085, 0.08], [0.66, 0.65, 0.115])], ...[-1, 0, 1].map((k): Piece => ['pele', strand([[0.675, 0.6, 0.115 + k * 0.045], [0.68, 0.53, 0.135 + k * 0.05]], [0.03, 0.022], 5, 2)]), ['pele', strand([[0.64, 0.66, 0.17], [0.625, 0.6, 0.215]], [0.028, 0.02], 5, 2)],
  ];
  const potato: Piece[] = [['batata', gem([0.12, 0.095, 0.095], [-0.66, 0.53, 0.2], 9, 6)]];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', [...other(lower()), ...potato]);
  const thigh = (): Piece[] => [['pijama', skinOver(limb([0.19, 0.61, 0.02], [0.21, 0.33, 0.04], 0.165, 0.135), [-0.12, 0.08, -0.3], [0.52, 0.9, 0.34], 0.1)]];
  // Slippers with ears: they are the only rabbits in the house.
  const shin = (): Piece[] => [
    ['pijama', skinOver(limb([0.21, 0.33, 0.04], [0.21, 0.1, 0.03], 0.13, 0.12), [-0.04, -0.12, -0.22], [0.46, 0.58, 0.28], 0.09)], ['pantufa', skinOver(floorAt(0.005, ball([0.215, 0.045, 0.12], [0.125, 0.1, 0.2])), [0.02, -0.16, -0.16], [0.42, 0.22, 0.42], 0.085)],
    ...[1, -1].flatMap((s): Piece[] => [['pantufa', strand([[0.215 + s * 0.045, 0.09, 0.15], [0.215 + s * 0.07, 0.19, 0.12], [0.215 + s * 0.1, 0.24, 0.05]], [0.026, 0.034, 0.012], 5, 3)], ['pupila', gem([0.014, 0.016, 0.01], [0.215 + s * 0.045, 0.055, 0.3], 5, 4)]]), ['nariz', gem([0.02, 0.016, 0.016], [0.215, 0.03, 0.322], 6, 4)],
  ];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));

  // --- The sofa. ---
  const soft = (r: Point, at: Point, stuff: Piece[0], cell = 0.13): Piece => { const [a, b, c] = r, k = Math.min(...r) * 0.75; return [stuff, skinOver((x, y, z) => { const u = Math.max(0, Math.abs(x - at[0]) - a + k), v = Math.max(0, Math.abs(y - at[1]) - b + k), w = Math.max(0, Math.abs(z - at[2]) - c + k); return Math.hypot(u, v, w) - k; }, at.map((q, i) => q - r[i] - cell * 1.6) as Point, at.map((q, i) => q + r[i] + cell * 1.6) as Point, cell)]; };
  const cushion = (w: number, at: Point, stuff: Piece[0], tilt: number, lean: number): Piece => [stuff, gem([w, w * 0.92, w * 0.36], [0, 0, 0], 10, 7).rotateX(tilt).rotateZ(lean).translate(...at)];
  const ski = (s: number): Piece[] => [
    ['madeira', strand([[s * 0.56, 0.035, -0.85], [s * 0.56, 0.035, -0.2], [s * 0.56, 0.035, 0.65], [s * 0.56, 0.1, 0.95], [s * 0.56, 0.3, 1.06]], [0.035, 0.035, 0.035, 0.032, 0.018], 6, 11)], ...[-0.45, 0.25].map((z): Piece => ['ferro', bare(new THREE.CylinderGeometry(0.028, 0.034, 0.2, 7)).translate(s * 0.56, 0.13, z)]),
  ];
  part('rolo', [
    soft([0.78, 0.15, 0.52], [0, 0.33, -0.1], 'sofa'), soft([0.78, 0.44, 0.15], [0, 0.78, -0.56], 'sofa'), ...[1, -1].map((s) => soft([0.15, 0.23, 0.5], [s * 0.76, 0.6, -0.08], 'sofa')), soft([0.56, 0.08, 0.4], [0, 0.5, -0.04], 'sofa', 0.12), ...ski(1), ...ski(-1),
    ['madeira', box([1.2, 0.03, 0.26], [0, 0.13, 0.62])], // where the slippers rest
    cushion(0.27, [0.46, 0.92, -0.34], 'almofada', -0.2, 0.3), cushion(0.26, [-0.48, 0.9, -0.34], 'almofadb', -0.2, -0.35), cushion(0.23, [0.3, 1.24, -0.5], 'almofadb', -0.1, 0.7), cushion(0.24, [-0.24, 1.25, -0.5], 'almofada', -0.1, 0.2), cushion(0.2, [0.72, 0.92, 0.02], 'almofadb', 1.3, 0.2),
    // His sack of potatoes, and the snow of the way down.
    ['saco', skinOver(floorAt(0.07, melt(0.05, ball([-1.12, 0.3, 0.05], [0.24, 0.27, 0.24]), ball([-1.12, 0.52, 0.05], [0.17, 0.1, 0.17]))), [-1.5, -0.04, -0.33], [-0.74, 0.76, 0.43], 0.1)],
    ...[[-1.18, 0.62, 0.08], [-1.05, 0.63, 0.0], [-1.12, 0.66, 0.12], [-1.16, 0.63, -0.05]].map(([x, y, z], i): Piece => ['batata', gem([0.095, 0.075, 0.075], [x, y, z], 7, 5).rotateY(i * 0.01)]), ['madeira', box([0.62, 0.03, 0.4], [-1.05, 0.06, 0.05])],
    ['branco', gem([0.62, 0.045, 0.12], [0.02, 1.215, -0.57], 12, 5)], ['branco', gem([0.12, 0.035, 0.3], [-0.76, 0.83, -0.14], 9, 4)],
  ]);
  return model;
}

/** A heap of soft snow about `radius` metres wide, its hollows in blue, and a crooked red flag on top. */
export function buildDrift(radius: number) {
  const roll = dice(24), lumps = Array.from({ length: 5 }, (_, i) => ball([Math.sin(i * 1.26) * radius * 0.45, 0.1, Math.cos(i * 1.26) * radius * 0.45], [radius * roll(0.45, 0.6), radius * roll(0.36, 0.55), radius * roll(0.45, 0.6)]));
  const snow = skinOver(floorAt(-0.1, melt(0.7, ball([0, 0.1, 0], [radius * 0.8, radius * 0.72, radius * 0.8]), ...lumps)), [-radius * 1.3, -0.7, -radius * 1.3], [radius * 1.3, radius * 1.1, radius * 1.3], 0.34);
  const pole = bare(new THREE.CylinderGeometry(0.05, 0.05, 2, 6)).rotateZ(-0.14).translate(0.12, radius * 0.72 + 0.8, 0), flag = bare(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 3)).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2 - 0.14).translate(0.62, radius * 0.72 + 1.45, 0);
  return { snow, pole: mergeGeometries([pole]), flag };
}
