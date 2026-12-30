// Elli, made in code like thrym.ts until her sculpted model is ready. A short, broad grandmother in a cardigan and wrestling boots, with a bun, round glasses, a cane and a champion's belt bigger than she is.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xe3b094, 0.7, 0], cabelo: [0xe9e6ee, 0.85, 0], lilas: [0x8a5fb8, 0.95, 0], xale: [0xe7a8c0, 0.95, 0], saia: [0x4a3a6e, 0.9, 0], bolinha: [0xf3e6c8, 0.9, 0], ouro: [0xf6b93a, 0.25, 0.75], rubi: [0xe0334a, 0.15, 0.1, 0.35], couro: [0x3a2430, 0.6, 0],
  bota: [0xc23a48, 0.5, 0], cadarco: [0xf8f2e6, 0.85, 0], madeira: [0x7a4a28, 0.6, 0], olho: [0xfdfaf2, 0.2, 0], iris: [0x4a7ab8, 0.2, 0], pupila: [0x15141c, 0.1, 0], boca: [0xa8404a, 0.6, 0], aro: [0xf0c864, 0.25, 0.7], perola: [0xfaf4ec, 0.2, 0.1],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.78, 0], tronco: [0, 0.86, 0], cabeca: [0, 1.36, 0.05], capa: [0, 1.34, 0],
  'braco-e': [0.29, 1.24, 0.02], 'antebraco-e': [0.43, 0.98, 0.03], 'coxa-e': [0.13, 0.72, 0], 'canela-e': [0.14, 0.42, 0.01],
};

export function buildElli() {
  const { model, part, other } = assemble('Elli', LOOKS, JOINTS), roll = dice(51);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const ring = (r: number, thick: number, at: Point, turn = Math.PI / 2, sides = 5, steps = 16) => bare(new THREE.TorusGeometry(r, thick, sides, steps).rotateX(turn)).translate(...at);

  // --- The skirt, pleated, and the belt. ---
  const flare = (u: number, w: number): Point => { const a = u * Math.PI * 2, r = 0.25 + w * 0.13 + Math.cos(a * 14) * 0.012 * w; return [Math.sin(a) * r, 0.9 - w * 0.43, Math.cos(a) * r * 0.86]; };
  part('quadril', [
    ['saia', sheet(flare, 56, 4, 0.02)], ['saia', skinOver(ball([0, 0.82, 0], [0.26, 0.14, 0.23]), [-0.34, 0.62, -0.3], [0.34, 1.0, 0.3], 0.07)],
    ...Array.from({ length: 20 }, (_, i): Piece => { const [x, y, z] = flare((i * 0.381966) % 1, 0.2 + (i / 20) * 0.7), r = Math.hypot(x, z); return ['bolinha', gem([0.018, 0.018, 0.018], [x * (1 + 0.012 / r), y, z * (1 + 0.012 / r)], 6, 4)]; }),
    ['couro', bare(new THREE.CylinderGeometry(0.29, 0.29, 0.1, 24, 1, true)).scale(1, 1, 0.9).translate(0, 0.87, 0)], ['couro', bare(new THREE.CylinderGeometry(0.283, 0.283, 0.1, 24)).scale(1, 1, 0.9).translate(0, 0.87, 0)],
    // The plate: a shield with a ruby and two stars.
    ['ouro', facets(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 8).rotateX(Math.PI / 2)).scale(1.15, 0.9, 1).translate(0, 0.87, 0.272)], ['ouro', ring(0.125, 0.012, [0, 0.87, 0.29], 0, 5, 20)], ['rubi', facets(new THREE.OctahedronGeometry(0.055, 0).scale(1, 1.15, 0.5)).translate(0, 0.87, 0.298)],
    ...[1, -1].map((s): Piece => ['ouro', facets(new THREE.CylinderGeometry(0.062, 0.062, 0.022, 6).rotateX(Math.PI / 2)).rotateY(s * 0.85).translate(s * 0.215, 0.87, 0.188)]),
  ]);

  const chest = melt(0.07, ball([0, 1.0, 0], [0.25, 0.17, 0.2]), ball([0, 1.19, -0.01], [0.265, 0.17, 0.19]));
  part('tronco', [
    ['lilas', skinOver(chest, [-0.36, 0.76, -0.3], [0.36, 1.44, 0.3], 0.068)], ['pele', skinOver(limb([0, 1.28, 0], [0, 1.42, 0.03], 0.085, 0.07), [-0.14, 1.2, -0.12], [0.14, 1.48, 0.15], 0.05)],
    ['bolinha', strand([[0, 1.3, 0.13], [0, 1.18, 0.185], [0, 1.0, 0.208], [0, 0.88, 0.19]], [0.016, 0.018, 0.018, 0.016], 4, 8)], ...[1.2, 1.09, 0.98].map((y): Piece => ['ouro', gem([0.017, 0.017, 0.01], [0.035, y, 0.205 - Math.abs(y - 1.02) * 0.15], 7, 5)]),
    ...Array.from({ length: 13 }, (_, i): Piece => { const a = (i / 12 - 0.5) * 3.6; return ['perola', gem([0.018, 0.018, 0.018], [Math.sin(a) * 0.115, 1.33 - Math.cos(a) * 0.05, 0.04 + Math.cos(a) * 0.135], 7, 5)]; }),
  ]);
  // The shawl, fringed.
  const fall = (u: number, w: number): Point => { const a = (u - 0.5) * 5.1 + Math.PI, r = 0.13 + Math.sin(Math.min(1, w * 1.4) * Math.PI / 2) * 0.24; return [Math.sin(a) * r * 1.06, 1.375 - w * w * 0.3 - w * 0.05, Math.cos(a) * r * 0.78 - 0.01]; };
  part('capa', [['xale', sheet(fall, 24, 6, 0.024)], ...Array.from({ length: 21 }, (_, i): Piece => { const [x, y, z] = fall(i / 20, 1); return ['bolinha', strand([[x, y, z], [x * 1.03, y - 0.04, z * 1.03], [x * 1.04, y - 0.085 - roll() * 0.02, z * 1.04]], [0.012, 0.011, 0.004], 4, 3)]; })]);

  const skull = melt(0.04, ball([0, 1.55, 0.05], [0.165, 0.17, 0.16]), ball([0, 1.45, 0.085], [0.13, 0.085, 0.12]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.24, 1.32, -0.16], [0.24, 1.76, 0.26], 0.055)], ['pele', gem([0.032, 0.034, 0.038], [0, 1.515, 0.215], 9, 7)],
    ['boca', strand([[-0.065, 1.45, 0.178], [0, 1.43, 0.205], [0.065, 1.45, 0.178]], [0.005, 0.013, 0.005], 5, 6)],
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.575, 0.03], [0.185, 0.18, 0.175])(x, y, z), 1.6 - y + Math.max(-1.2, -0.05 + z) * 1.1), [-0.25, 1.34, -0.2], [0.25, 1.82, 0.24], 0.055)],
    ['cabelo', skinOver(ball([0, 1.8, -0.045], [0.1, 0.085, 0.095]), [-0.14, 1.68, -0.18], [0.14, 1.92, 0.09], 0.045)], ['lilas', ring(0.075, 0.016, [0, 1.735, -0.03], Math.PI / 2 - 0.2, 5, 14)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['madeira', strand([[s * 0.13, 1.86, -0.09], [0, 1.8, -0.045], [s * -0.1, 1.745, -0.0]], [0.007, 0.007, 0.004], 4, 4)], ['perola', gem([0.016, 0.016, 0.016], [s * 0.135, 1.863, -0.092], 6, 4)],
      ['olho', gem([0.031, 0.03, 0.013], [s * 0.066, 1.565, 0.198])], ['iris', gem([0.017, 0.019, 0.007], [s * 0.063, 1.565, 0.209], 8, 6)], ['pupila', gem([0.009, 0.01, 0.004], [s * 0.063, 1.565, 0.2155], 6, 5)],
      ['aro', ring(0.052, 0.0065, [s * 0.067, 1.56, 0.222], 0.05, 5, 18)], ['aro', strand([[s * 0.118, 1.565, 0.215], [s * 0.16, 1.57, 0.14], [s * 0.17, 1.565, 0.04]], [0.005, 0.005, 0.005], 4, 4)],
      ['cabelo', strand([[s * 0.025, 1.632, 0.205], [s * 0.07, 1.645, 0.195], [s * 0.115, 1.622, 0.165]], [0.007, 0.012, 0.004], 4, 5)], ['xale', gem([0.03, 0.022, 0.01], [s * 0.1, 1.49, 0.165], 7, 5)], ['perola', gem([0.015, 0.018, 0.015], [s * 0.172, 1.5, 0.04], 6, 5)],
    ]), ['aro', strand([[-0.016, 1.565, 0.226], [0, 1.572, 0.232], [0.016, 1.565, 0.226]], [0.005, 0.005, 0.005], 4, 3)],
  ]);

  // --- Arms of someone who has thrown every hero there ever was. ---
  const upper = (): Piece[] => [['lilas', skinOver(melt(0.03, limb([0.27, 1.24, 0.02], [0.43, 0.98, 0.03], 0.115, 0.095), ball([0.37, 1.12, 0.05], [0.11, 0.12, 0.1])), [0.1, 0.84, -0.16], [0.58, 1.4, 0.2], 0.062)]];
  const lower = (): Piece[] => [['lilas', skinOver(limb([0.43, 0.98, 0.03], [0.475, 0.86, 0.05], 0.1, 0.1), [0.28, 0.72, -0.12], [0.62, 1.12, 0.2], 0.06)], ['bolinha', ring(0.092, 0.022, [0.49, 0.82, 0.06], Math.PI / 2 - 0.15)], ['pele', skinOver(melt(0.03, limb([0.48, 0.86, 0.055], [0.51, 0.72, 0.08], 0.078, 0.058), ball([0.515, 0.655, 0.09], [0.06, 0.07, 0.065])), [0.38, 0.53, -0.04], [0.63, 0.95, 0.21], 0.048)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.525, 0.62, 0.09 + i * 0.038], [0.545, 0.565, 0.1 + i * 0.042], [0.52, 0.535, 0.105 + i * 0.04]], [0.024, 0.023, 0.015], 5, 3)]), ['pele', strand([[0.49, 0.67, 0.135], [0.48, 0.61, 0.17], [0.5, 0.575, 0.175]], [0.021, 0.022, 0.014], 5, 3)]];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower());
  // The cane, by its crook.
  part('antebraco-d', [...other(lower()), ['madeira', strand([[-0.54, 0.64, -0.02], [-0.54, 0.7, 0.03], [-0.54, 0.69, 0.1], [-0.54, 0.6, 0.135], [-0.54, 0.34, 0.15], [-0.54, 0.1, 0.16]], [0.02, 0.022, 0.023, 0.022, 0.02, 0.017], 6, 14)], ['couro', gem([0.025, 0.03, 0.025], [-0.54, 0.1, 0.16], 7, 5)], ['ouro', ring(0.023, 0.009, [-0.54, 0.5, 0.142])]]);
  const thigh = (): Piece[] => [['pele', skinOver(limb([0.13, 0.72, 0], [0.14, 0.42, 0.01], 0.095, 0.075), [0, 0.3, -0.13], [0.28, 0.84, 0.14], 0.055)]];
  const shin = (): Piece[] => [['pele', skinOver(limb([0.14, 0.42, 0.01], [0.143, 0.28, 0], 0.075, 0.066), [0.03, 0.2, -0.1], [0.25, 0.52, 0.11], 0.045)], ['cadarco', ring(0.077, 0.018, [0.143, 0.325, 0])],
    ['bota', skinOver(floorAt(0, melt(0.035, limb([0.143, 0.31, 0], [0.145, 0.1, 0], 0.08, 0.07), ball([0.147, 0.055, 0.075], [0.08, 0.075, 0.14]))), [0.03, -0.05, -0.12], [0.26, 0.42, 0.25], 0.045)],
    ...[0, 1, 2, 3].map((i): Piece => ['cadarco', strand([[0.103, 0.27 - i * 0.045, 0.062 + i * i * 0.006], [0.145, 0.255 - i * 0.045, 0.088 + i * i * 0.006], [0.187, 0.27 - i * 0.045, 0.062 + i * i * 0.006]], [0.008, 0.009, 0.008], 4, 4)]), ['ouro', facets(new THREE.CylinderGeometry(0.03, 0.03, 0.014, 5).rotateZ(Math.PI / 2)).translate(0.224, 0.23, 0)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
