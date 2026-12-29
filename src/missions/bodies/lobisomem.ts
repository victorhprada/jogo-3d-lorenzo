// The Lobisomem, made in code like thrym.ts until his sculpted model is ready. The seventh son, an accountant: a big shy wolf on two legs, in what is left of a white shirt, with a red tie, a wristwatch and a briefcase he never lets go of.
// `maleta` is the briefcase, at the end of his left arm; it is hidden while he picks up the papers. The duel aims at it: see CASE.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pelo: [0x5b4a40, 0.95, 0], claro: [0xb99f86, 0.95, 0], couro: [0x171214, 0.4, 0], camisa: [0xf2efe6, 0.85, 0], gravata: [0xc9252b, 0.6, 0], calca: [0x2f3a52, 0.9, 0], maleta: [0x8a4a22, 0.55, 0], latao: [0xe0b04a, 0.3, 0.9],
  olho: [0xffd54a, 0.2, 0, 1.2], pupila: [0x140f0c, 0.1, 0], dente: [0xfff6e2, 0.3, 0], garra: [0x241c1a, 0.4, 0], boca: [0x7a2430, 0.6, 0], papel: [0xfffaf0, 0.9, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

/** The middle of the briefcase, in the 2 m of the model. */
export const CASE: Point = [0.93, 0.72, 0.12];
const JOINTS: Record<string, Point> = {
  quadril: [0, 0.86, 0], tronco: [0, 0.94, 0], cabeca: [0, 1.46, 0.14], cauda: [0, 0.9, -0.17], maleta: [0.62, 1.0, 0.06],
  'braco-e': [0.29, 1.38, 0.03], 'antebraco-e': [0.47, 1.06, 0.02], 'coxa-e': [0.14, 0.82, 0], 'canela-e': [0.17, 0.46, 0.06],
};

export function buildLobisomem() {
  const { model, part, other } = assemble('Lobisomem', LOOKS, JOINTS), roll = dice(41), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const box = (r: Point, at: Point) => bare(new THREE.BoxGeometry(...r)).translate(...at);
  const fur = (skin: THREE.BufferGeometry, every: number, thick: number, long: number, where: (p: THREE.Vector3) => boolean, way = v(0, -1, -0.2), stuff: Piece[0] = 'pelo'): Piece[] =>
    tufts(skin, every, thick, roll, (p, n) => (where(p) ? { to: way.clone().addScaledVector(n, 0.6), long } : null)).map((g) => [stuff, g]);

  part('quadril', [
    ['calca', skinOver(ball([0, 0.86, 0], [0.2, 0.15, 0.17]), [-0.3, 0.64, -0.26], [0.3, 1.08, 0.26], 0.075)], ['couro', bare(new THREE.TorusGeometry(0.186, 0.022, 5, 20).rotateX(Math.PI / 2).scale(1, 1.2, 0.86)).translate(0, 0.94, 0)], ['latao', box([0.07, 0.055, 0.02], [0, 0.94, 0.165])],
  ]);
  // --- A chest too big for the shirt: the buttons gave up last month. ---
  const trunk = skinOver(melt(0.09, ball([0, 1.05, 0.0], [0.19, 0.18, 0.16]), ball([0, 1.29, 0.02], [0.29, 0.2, 0.2]), limb([0, 1.38, 0.0], [0, 1.5, 0.12], 0.15, 0.12)), [-0.42, 0.8, -0.3], [0.42, 1.68, 0.36], 0.07);
  const cloth = (a: number, y: number): Point => { const t = THREE.MathUtils.clamp((y - 0.95) / 0.45, 0, 1), w = 0.2 + Math.sin(t * 2.1) * 0.125, d = 0.175 + Math.sin(t * 2.1) * 0.055; return [Math.sin(a) * w, y, Math.cos(a) * d + 0.012]; };
  part('tronco', [
    ['pelo', trunk], ...fur(trunk, 1.6, 0.05, 0.16, (p) => p.y > 1.42 && p.z < 0.12), ...fur(trunk, 2, 0.045, 0.13, (p) => p.z > 0.1 && p.y > 1.1 && p.y < 1.45 && Math.abs(p.x) < 0.09, v(0, -1, 0.1), 'claro'),
    ['camisa', sheet((u, w) => { const a = 0.38 + u * (Math.PI * 2 - 0.76), rag = Math.abs(Math.sin(a * 7)) * 0.05; return cloth(a, 1.42 - w * (0.47 - rag)); }, 34, 6, 0.016)],
    ...[1, -1].map((s): Piece => ['camisa', sheet((u, w) => [s * (0.03 + u * 0.13), 1.5 - w * 0.09 - u * 0.02, 0.215 - u * 0.05 + w * 0.02], 4, 2, 0.014)]),
    ['gravata', facets(new THREE.CylinderGeometry(0.036, 0.024, 0.06, 6).translate(0, 1.44, 0.25))], ['gravata', sheet((u, w) => { const k = w < 0.86 ? 0.022 + w * 0.038 : 0.055 * (1 - (w - 0.86) / 0.14); return [(u - 0.5) * 2 * k + Math.sin(w * 3) * 0.025, 1.42 - w * 0.42, 0.262 - w * 0.02 + Math.sin(w * 4) * 0.012]; }, 2, 8, 0.012)],
    ['latao', box([0.07, 0.012, 0.012], [0.022, 1.21, 0.275])],
  ]);

  // --- The head: ears back, eyebrows of somebody who has just remembered a deadline. ---
  const skull = skinOver(melt(0.045, ball([0, 1.62, 0.2], [0.15, 0.145, 0.16]), limb([0, 1.59, 0.3], [0, 1.545, 0.52], 0.085, 0.058), ball([0, 1.52, 0.2], [0.12, 0.09, 0.12])), [-0.24, 1.36, -0.02], [0.24, 1.84, 0.66], 0.05);
  part('cabeca', [
    ['pelo', skull], ...fur(skull, 1.3, 0.045, 0.16, (p) => p.z < 0.24 && Math.abs(p.x) > 0.09 && p.y < 1.66, v(0, -0.6, -0.8), 'claro'), ...fur(skull, 2, 0.045, 0.13, (p) => p.y > 1.7 && p.z < 0.26, v(0, 0.4, -1)),
    ['claro', skinOver(melt(0.02, limb([0, 1.535, 0.32], [0, 1.5, 0.5], 0.062, 0.042)), [-0.12, 1.4, 0.22], [0.12, 1.62, 0.6], 0.045)], ['boca', strand([[-0.055, 1.52, 0.42], [-0.035, 1.512, 0.525], [0, 1.52, 0.552], [0.035, 1.512, 0.525], [0.055, 1.52, 0.42]], [0.01, 0.011, 0.011, 0.011, 0.01], 4, 8)],
    ['couro', gem([0.042, 0.032, 0.03], [0, 1.585, 0.575], 8, 6)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['pelo', facets(new THREE.ConeGeometry(0.07, 0.25, 6).scale(1, 1, 0.5).rotateX(-0.5).rotateZ(-s * 0.55).translate(s * 0.155, 1.82, 0.12))], ['claro', facets(new THREE.ConeGeometry(0.042, 0.17, 5).scale(1, 1, 0.4).rotateX(-0.5).rotateZ(-s * 0.55).translate(s * 0.152, 1.81, 0.145))],
      ['olho', gem([0.042, 0.045, 0.024], [s * 0.074, 1.665, 0.332])], ['pupila', gem([0.016, 0.022, 0.012], [s * 0.068, 1.662, 0.352], 7, 5)], ['pelo', strand([[s * 0.022, 1.735, 0.335], [s * 0.075, 1.735, 0.34], [s * 0.135, 1.69, 0.29]], [0.022, 0.024, 0.006], 5, 5)],
      ...[[0.5, 0.036, 0.055], [0.45, 0.048, 0.035]].map(([z, x, long]): Piece => ['dente', strand([[s * x, 1.525, z], [s * x, 1.525 - long, z + 0.004]], [0.011, 0], 4, 2)]),
    ]),
  ]);
  const brush = strand([[0, 0.9, -0.15], [0, 0.78, -0.34], [0, 0.58, -0.46], [0, 0.42, -0.45]], [0.045, 0.08, 0.075, 0.01], 7, 8);
  part('cauda', [['pelo', brush], ...fur(brush, 1.3, 0.045, 0.13, (p) => p.z < -0.25)]);

  // --- The briefcase, with a sticker and a corner of paper that will not go in. ---
  const [cx, cy, cz] = CASE;
  part('maleta', [
    ['maleta', box([0.13, 0.33, 0.46], [cx, cy, cz])], ...[-1, 1].flatMap((s): Piece[] => [['latao', box([0.14, 0.05, 0.05], [cx, cy + 0.145, cz + s * 0.21])], ['latao', box([0.14, 0.05, 0.05], [cx, cy - 0.145, cz + s * 0.21])], ['latao', box([0.02, 0.045, 0.05], [cx + 0.07, cy + 0.075, cz + s * 0.11])]]),
    ['couro', box([0.136, 0.012, 0.464], [cx, cy + 0.075, cz])], ['couro', strand([[cx, cy + 0.16, cz - 0.09], [cx, cy + 0.235, cz - 0.07], [cx, cy + 0.235, cz + 0.07], [cx, cy + 0.16, cz + 0.09]], [0.016, 0.018, 0.018, 0.016], 5, 8)],
    ['papel', box([0.012, 0.1, 0.1], [cx + 0.02, cy + 0.19, cz + 0.15]).rotateY(0)], ['gravata', gem([0.008, 0.06, 0.06], [cx + 0.066, cy - 0.05, cz - 0.08], 9, 7)],
  ]);

  const upper = (): Piece[] => { const g = skinOver(limb([0.28, 1.38, 0.03], [0.47, 1.06, 0.02], 0.105, 0.075), [0.12, 0.92, -0.14], [0.6, 1.54, 0.2], 0.068); return [['pelo', g], ...fur(g, 2, 0.04, 0.11, (p) => p.y < 1.2), ['camisa', strand([[0.27, 1.4, 0.03], [0.36, 1.245, 0.025], [0.4, 1.18, 0.022]], [0.13, 0.118, 0.125], 9, 5, false)]]; };
  const lower = (watch: boolean): Piece[] => {
    const g = skinOver(melt(0.03, limb([0.47, 1.06, 0.02], [0.6, 0.78, 0.09], 0.07, 0.062), ball([0.625, 0.7, 0.11], [0.065, 0.08, 0.075])), [0.34, 0.56, -0.1], [0.74, 1.18, 0.24], 0.06);
    return [['pelo', g], ...fur(g, 2, 0.04, 0.12, (p) => p.y > 0.8 && p.y < 1), ...[-1, 0, 1].flatMap((i): Piece[] => [['couro', strand([[0.635, 0.66, 0.11 + i * 0.045], [0.665, 0.59, 0.12 + i * 0.055], [0.645, 0.54, 0.13 + i * 0.055]], [0.026, 0.025, 0.02], 5, 4)], ['garra', strand([[0.645, 0.545, 0.13 + i * 0.055], [0.615, 0.48, 0.14 + i * 0.06]], [0.016, 0], 4, 2)]]),
      ...(watch ? [['latao', bare(new THREE.TorusGeometry(0.066, 0.014, 5, 14).rotateX(Math.PI / 2).rotateZ(0.42)).translate(0.588, 0.805, 0.085)] as Piece, ['camisa', gem([0.014, 0.036, 0.036], [0.65, 0.83, 0.09], 8, 6)] as Piece] : [])];
  };
  part('braco-e', upper()); part('braco-d', other(upper()));
  part('antebraco-e', lower(true)); part('antebraco-d', other(lower(false)));
  // --- Trousers that end at the knee, and the legs of a wolf below them. ---
  const thigh = (): Piece[] => [['calca', skinOver(limb([0.13, 0.84, 0], [0.17, 0.46, 0.06], 0.125, 0.09), [-0.04, 0.32, -0.17], [0.32, 1.0, 0.2], 0.07)], ['calca', bare(new THREE.CylinderGeometry(0.095, 0.112, 0.08, 9, 1, true)).translate(0.172, 0.43, 0.06)]];
  const shin = (): Piece[] => {
    const g = skinOver(floorAt(0, melt(0.03, limb([0.17, 0.46, 0.06], [0.175, 0.22, -0.1], 0.07, 0.045), limb([0.175, 0.22, -0.1], [0.175, 0.07, 0.0], 0.045, 0.05), ball([0.178, 0.05, 0.08], [0.075, 0.055, 0.125]))), [0.05, -0.07, -0.2], [0.31, 0.58, 0.26], 0.055);
    return [['pelo', g], ...fur(g, 2, 0.035, 0.1, (p) => p.y > 0.25 && p.z < 0), ...[-1, 0, 1].map((i): Piece => ['garra', strand([[0.178 + i * 0.045, 0.04, 0.19], [0.178 + i * 0.05, 0.01, 0.25]], [0.02, 0], 4, 2)])];
  };
  part('coxa-e', thigh()); part('coxa-d', other(thigh()));
  part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
