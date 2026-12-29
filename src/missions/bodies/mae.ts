// The Mãe do Ouro, made in code like thrym.ts until her sculpted model is ready. A young woman of light: hair of golden fire, a gown that burns at the hem, more jewels than any one person needs, and a ball of fire in her hand.
// No legs: the gown (`saia`) touches the ground. `juba` is the hair, which moves by itself.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xa8683a, 0.45, 0.1], vestido: [0xf0b52c, 0.3, 0.6], dobra: [0xb5721a, 0.4, 0.6], ouro: [0xffd45e, 0.15, 0.95], rubi: [0xd4123a, 0.1, 0.2], chama: [0xff9a1c, 0.6, 0, 1.1], luz: [0xffe28a, 0.4, 0, 1.6], brasa: [0xff5a0a, 0.6, 0, 0.9],
  branco: [0xfff8e6, 0.2, 0], iris: [0xffa51c, 0.2, 0, 1.2], escuro: [0x3a1c10, 0.4, 0], boca: [0x9c2f2a, 0.4, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.98, 0], saia: [0, 0.98, 0], tronco: [0, 1.04, 0], cabeca: [0, 1.56, 0], juba: [0, 1.74, -0.03],
  'braco-e': [0.165, 1.43, 0], 'antebraco-e': [0.25, 1.18, 0.01],
};

export function buildMae() {
  const { model, part, other } = assemble('Mae', LOOKS, JOINTS), roll = dice(41);
  const gem = (r: Point, at: Point, wide = 8, tall = 6) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const line = (stuff: Piece[0], points: Point[], thick: number, sides = 4, steps = points.length * 3): Piece => [stuff, strand(points, points.map(() => thick), sides, steps)];
  const tongue = (stuff: Piece[0], points: Point[], r: number, steps = 6): Piece => [stuff, strand(points, points.map((_, i) => r * [0.75, 1, 0.72, 0.4, 0][Math.round((i / (points.length - 1)) * 4)]), 5, steps, false)];

  part('quadril', [['vestido', skinOver(melt(0.05, ball([0, 0.98, 0], [0.17, 0.13, 0.14]), ball([0, 0.86, -0.02], [0.18, 0.12, 0.15])), [-0.25, 0.7, -0.22], [0.25, 1.15, 0.2], 0.05)], ['ouro', bare(new THREE.TorusGeometry(0.146, 0.021, 6, 24).rotateX(Math.PI / 2)).scale(1, 1, 0.86).translate(0, 1.04, 0)], ['rubi', facets(new THREE.OctahedronGeometry(0.036)).scale(1, 1.2, 0.6).translate(0, 1.04, 0.138)]]);
  // --- The gown: folds that open towards the ground, and fire all around the hem. ---
  const radius = (w: number) => 0.165 + 0.36 * w ** 1.7, fold = (a: number, w: number) => Math.sin(a * 9) * 0.03 * w;
  const gown = (u: number, w: number): Point => { const a = u * Math.PI * 2, r = radius(w) + fold(a, w); return [Math.sin(a) * r, 0.99 - w * 0.95, Math.cos(a) * r - w * w * 0.07]; };
  part('saia', [
    ['vestido', sheet(gown, 40, 7, 0.014)], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i): Piece => { const a = ((i + 0.75) / 9) * Math.PI * 2, at = (w: number): Point => { const r = radius(w) - 0.018 * w + 0.004; return [Math.sin(a) * r, 0.99 - w * 0.95, Math.cos(a) * r - w * w * 0.07]; }; return ['dobra', strand([at(0.15), at(0.5), at(0.8), at(0.98)], [0.003, 0.012, 0.02, 0.026], 4, 7)]; }),
    line('ouro', Array.from({ length: 28 }, (_, i) => gown(i / 27, 0.9)), 0.014, 4, 40), ['luz', bare(new THREE.TorusGeometry(0.5, 0.03, 5, 32).rotateX(Math.PI / 2)).translate(0, 0.035, -0.07)],
    ...Array.from({ length: 18 }, (_, i): Piece => { const a = (i / 18) * Math.PI * 2 + roll() * 0.2, r = 0.53, h = 0.16 + roll() * 0.17, x = Math.sin(a), z = Math.cos(a); return tongue((['chama', 'brasa', 'luz'] as const)[i % 3], [[x * r, 0.02, z * r - 0.07], [x * (r + 0.05), h * 0.45, z * (r + 0.05) - 0.07], [x * (r - 0.02) + 0.03 * z, h * 0.8, z * (r - 0.02) - 0.07 - 0.03 * x], [x * (r + 0.01), h * 1.25, z * (r + 0.01) - 0.07]], 0.05, 5); }),
  ]);

  const chest = melt(0.045, ball([0, 1.1, 0], [0.125, 0.12, 0.1]), ball([0, 1.31, -0.005], [0.15, 0.14, 0.1]), ball([0.062, 1.31, 0.065], [0.062, 0.062, 0.05]), ball([-0.062, 1.31, 0.065], [0.062, 0.062, 0.05]), limb([0.13, 1.43, -0.005], [-0.13, 1.43, -0.005], 0.05, 0.05), limb([0, 1.43, 0], [0, 1.6, 0.005], 0.05, 0.046));
  const low: [Point, Point] = [[-0.24, 0.95, -0.16], [0.24, 1.69, 0.18]], neckline = (x: number) => 1.385 - Math.max(0, 0.055 - Math.abs(x)) * 0.8;
  part('tronco', [
    ['pele', skinOver((x, y, z) => Math.max(chest(x, y, z), neckline(x) - 0.03 - y), [-0.24, 1.26, -0.16], low[1], 0.044)], ['vestido', skinOver((x, y, z) => Math.max(chest(x, y, z) - 0.012, y - neckline(x)), low[0], [0.24, 1.46, 0.18], 0.05)],
    // Three necklaces, because two seemed too few.
    ...[[0.075, 1.475, 0.055], [0.105, 1.44, 0.1], [0.12, 1.41, 0.13]].map(([w, y, z], i): Piece => line('ouro', Array.from({ length: 9 }, (_, k) => { const a = (k / 8 - 0.5) * Math.PI * 1.15; return [Math.sin(a) * w, y - Math.cos(a) * (0.02 + i * 0.022) + (1 - Math.cos(a)) * 0.03, Math.cos(a) * z] as Point; }), 0.0085, 5, 16)),
    ['rubi', facets(new THREE.OctahedronGeometry(0.026)).scale(1, 1.4, 0.6).translate(0, 1.33, 0.142)], ...[-2, -1, 1, 2].map((i): Piece => ['luz', gem([0.011, 0.014, 0.009], [i * 0.036, 1.385 + Math.abs(i) * 0.012, 0.125 - Math.abs(i) * 0.012], 6, 4)]),
    ...[1, -1].flatMap((s): Piece[] => [['ouro', facets(new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2)).scale(0.075, 0.05, 0.075).rotateZ(-s * 0.5).translate(s * 0.165, 1.445, 0)], tongue('chama', [[s * 0.18, 1.46, -0.02], [s * 0.24, 1.53, -0.04], [s * 0.25, 1.61, -0.05], [s * 0.29, 1.68, -0.08]], 0.03, 5)]),
  ]);

  const face = melt(0.028, ball([0, 1.735, 0], [0.093, 0.118, 0.1]), ball([0, 1.665, 0.028], [0.057, 0.05, 0.057]), ball([0, 1.715, 0.098], [0.013, 0.026, 0.018]));
  part('cabeca', [
    ['pele', skinOver(face, [-0.14, 1.57, -0.14], [0.14, 1.89, 0.15], 0.03)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['branco', gem([0.021, 0.014, 0.012], [s * 0.037, 1.742, 0.086])], ['iris', gem([0.0105, 0.012, 0.007], [s * 0.037, 1.742, 0.0945], 8, 5)], ['escuro', gem([0.0045, 0.006, 0.004], [s * 0.037, 1.742, 0.1005], 6, 4)],
      line('escuro', [[s * 0.013, 1.745, 0.094], [s * 0.037, 1.759, 0.0965], [s * 0.062, 1.75, 0.08], [s * 0.073, 1.76, 0.07]], 0.0042, 4, 7), line('escuro', [[s * 0.018, 1.783, 0.096], [s * 0.042, 1.795, 0.09], [s * 0.066, 1.784, 0.072]], 0.0052, 4, 5),
      ['pele', gem([0.014, 0.026, 0.017], [s * 0.092, 1.73, 0.005], 7, 5)], ['ouro', bare(new THREE.TorusGeometry(0.026, 0.006, 5, 12)).rotateY(0.5).translate(s * 0.098, 1.672, 0.012)], ['rubi', gem([0.009, 0.012, 0.009], [s * 0.098, 1.638, 0.012], 6, 4)], ['luz', gem([0.004, 0.004, 0.003], [s * 0.055, 1.71, 0.088], 5, 4)],
    ]), ['boca', gem([0.024, 0.0075, 0.01], [0, 1.671, 0.091], 8, 4)], ['boca', gem([0.018, 0.0075, 0.01], [0, 1.6635, 0.089], 8, 4)],
    // The crown, with its rays.
    ['ouro', bare(new THREE.TorusGeometry(0.099, 0.011, 5, 24).rotateX(Math.PI / 2 - 0.16)).translate(0, 1.812, 0.0)], ...[-3, -2, -1, 0, 1, 2, 3].map((i): Piece => ['ouro', facets(new THREE.ConeGeometry(0.014, 0.13 - Math.abs(i) * 0.018, 4).translate(0, 0.055, 0.1).rotateX(-0.12).rotateY(i * 0.36)).translate(0, 1.822, 0)]), ['rubi', gem([0.013, 0.015, 0.008], [0, 1.827, 0.108], 6, 4)],
  ]);
  // --- Hair of fire: long tongues that go up and back. ---
  part('juba', [
    ['chama', skinOver((x, y, z) => Math.max(ball([0, 1.755, -0.03], [0.116, 0.125, 0.112])(x, y, z), z * 0.9 + (1.76 - y) * 0.55 - 0.035), [-0.18, 1.56, -0.2], [0.18, 1.94, 0.14], 0.046)],
    ...Array.from({ length: 17 }, (_, i): Piece => { const a = (i / 16 - 0.5) * 3.7, x = Math.sin(a), z = -Math.cos(a), h = 0.13 + roll() * 0.18 + (1 - Math.abs(i / 16 - 0.5) * 2) * 0.12, back = Math.max(0, z);
      return tongue((['chama', 'luz', 'brasa'] as const)[i % 3], [[x * 0.075, 1.74 + back * 0.02, -0.03 + z * 0.07 + 0], [x * 0.155, 1.79 + h * 0.2, -0.05 + z * 0.13], [x * 0.17 + (roll() - 0.5) * 0.06, 1.8 + h * 0.6, -0.09 + z * 0.15], [x * 0.14 + (roll() - 0.5) * 0.08, 1.81 + h, -0.14 + z * 0.14], [x * 0.17, 1.83 + h * 1.25, -0.2 + z * 0.12]], 0.056, 7); }),
    ...[1, -1].flatMap((s): Piece[] => [tongue('chama', [[s * 0.08, 1.76, -0.03], [s * 0.125, 1.64, -0.04], [s * 0.115, 1.5, -0.06], [s * 0.16, 1.36, -0.08], [s * 0.13, 1.22, -0.1]], 0.045, 9), tongue('luz', [[s * 0.06, 1.72, -0.08], [s * 0.09, 1.56, -0.11], [s * 0.06, 1.4, -0.15], [s * 0.1, 1.24, -0.16], [s * 0.05, 1.08, -0.2]], 0.05, 9)]),
    tongue('chama', [[0, 1.72, -0.1], [0.02, 1.54, -0.14], [-0.03, 1.36, -0.17], [0.03, 1.18, -0.2], [-0.02, 1.0, -0.25]], 0.062, 10),
  ]);

  const upper = (): Piece[] => [['pele', skinOver(limb([0.165, 1.42, 0], [0.25, 1.18, 0.01], 0.042, 0.032), [0.09, 1.1, -0.07], [0.32, 1.49, 0.08], 0.04)], ['ouro', bare(new THREE.TorusGeometry(0.042, 0.009, 5, 14).rotateX(Math.PI / 2).rotateZ(0.34)).translate(0.215, 1.29, 0.005)]];
  const lower = (): Piece[] => [['pele', skinOver(melt(0.012, limb([0.25, 1.18, 0.01], [0.3, 0.97, 0.05], 0.034, 0.022), ball([0.31, 0.925, 0.06], [0.024, 0.042, 0.032])), [0.19, 0.84, -0.05], [0.38, 1.25, 0.12], 0.031)], ...[0, 1, 2].map((i): Piece => ['ouro', bare(new THREE.TorusGeometry(0.032 - i * 0.001, 0.007, 5, 12).rotateX(Math.PI / 2).rotateZ(0.22)).translate(0.287 + i * 0.005, 1.03 - i * 0.022, 0.04 + i * 0.004)]),
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.314, 0.9, 0.06 + i * 0.019], [0.318, 0.862, 0.066 + i * 0.022], [0.312, 0.838, 0.072 + i * 0.022]], [0.0105, 0.009, 0.004], 5, 4)])];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower());
  part('antebraco-d', [...other(lower()), ['luz', gem([0.075, 0.075, 0.075], [-0.325, 0.78, 0.075], 12, 9)], ...Array.from({ length: 7 }, (_, i): Piece => { const a = i * 0.9, x = Math.cos(a), z = Math.sin(a); return tongue(i % 2 ? 'chama' : 'brasa', [[-0.325 + x * 0.06, 0.77, 0.075 + z * 0.06], [-0.325 + x * 0.1, 0.84, 0.075 + z * 0.1], [-0.325 + x * 0.07, 0.91, 0.075 + z * 0.07], [-0.325 + x * 0.05, 0.97, 0.075 + z * 0.05]], 0.035, 5); })]);
  return model;
}
