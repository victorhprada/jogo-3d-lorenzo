// Hugi, made in code like thrym.ts until his sculpted model is ready. A thin boy made of blue light, in running kit: number zero on his chest, wings on his shoes and hair blown back even when he stands still.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, feather, floorAt, limb, melt, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  luz: [0x2f8cf0, 0.35, 0, 0.35], clarao: [0xa8ecff, 0.3, 0, 0.85], cabelo: [0xd8f6ff, 0.4, 0, 0.75], camisa: [0xf6f4ea, 0.75, 0], faixa: [0xffc42e, 0.7, 0], calcao: [0x16296b, 0.75, 0],
  olho: [0xffffff, 0.2, 0], iris: [0x1c49c8, 0.2, 0], pupila: [0x071028, 0.1, 0], boca: [0x12306e, 0.5, 0], tenis: [0xffc42e, 0.5, 0], sola: [0xf4f2ea, 0.8, 0], pena: [0xffffff, 0.7, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.95, 0], tronco: [0, 1.0, 0], cabeca: [0, 1.52, 0], juba: [0, 1.76, -0.04],
  'braco-e': [0.19, 1.43, 0], 'antebraco-e': [0.29, 1.17, 0.0], 'coxa-e': [0.095, 0.92, 0], 'canela-e': [0.11, 0.51, 0.01],
};

export function buildHugi() {
  const { model, part, other } = assemble('Hugi', LOOKS, JOINTS), roll = dice(43);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

  part('quadril', [['calcao', skinOver(ball([0, 0.95, 0], [0.155, 0.1, 0.12]), [-0.22, 0.8, -0.18], [0.22, 1.1, 0.18], 0.045)]]);
  const chest = melt(0.09, limb([0, 1.0, 0], [0, 1.2, 0], 0.115, 0.115), ball([0, 1.34, -0.005], [0.17, 0.125, 0.105]));
  part('tronco', [
    ['luz', skinOver(limb([0, 1.42, 0], [0, 1.57, 0.005], 0.055, 0.05), [-0.1, 1.36, -0.1], [0.1, 1.62, 0.1], 0.036)], ['camisa', skinOver(chest, [-0.26, 0.84, -0.19], [0.26, 1.56, 0.19], 0.046)],
    // The zero, in front and behind: the time he makes.
    ...[1, -1].map((s): Piece => ['calcao', bare(new THREE.TorusGeometry(0.05, 0.014, 6, 18).scale(0.8, 1.25, 1)).rotateX(s * -0.05).translate(0, 1.24, s * 0.128)]),
    ['faixa', strand([[-0.13, 1.44, 0.06], [-0.06, 1.38, 0.115], [0, 1.4, 0.112], [0.06, 1.38, 0.115], [0.13, 1.44, 0.06]], [0.01, 0.012, 0.012, 0.012, 0.01], 4, 12)],
  ]);

  const skull = melt(0.03, ball([0, 1.71, 0.01], [0.128, 0.14, 0.13]), ball([0, 1.625, 0.045], [0.085, 0.065, 0.082]));
  part('cabeca', [
    ['luz', skinOver(skull, [-0.18, 1.52, -0.16], [0.18, 1.9, 0.19], 0.042)], ['luz', gem([0.017, 0.022, 0.026], [0, 1.675, 0.142], 8, 6)],
    ['faixa', bare(new THREE.TorusGeometry(0.133, 0.017, 6, 22).rotateX(Math.PI / 2 - 0.12)).translate(0, 1.772, 0.012)],
    ['boca', strand([[-0.05, 1.622, 0.118], [-0.01, 1.602, 0.132], [0.055, 1.632, 0.115]], [0.005, 0.012, 0.004], 5, 6)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.034, 0.036, 0.013], [s * 0.052, 1.71, 0.128])], ['iris', gem([0.019, 0.024, 0.008], [s * 0.048, 1.708, 0.139], 9, 6)], ['pupila', gem([0.01, 0.013, 0.005], [s * 0.048, 1.708, 0.146], 7, 5)], ['olho', gem([0.004, 0.005, 0.003], [s * 0.048 + 0.007, 1.717, 0.15], 5, 3)],
      ['cabelo', strand([[s * 0.02, 1.748, 0.14], [s * 0.06, 1.762 + (s > 0 ? 0.012 : 0), 0.13], [s * 0.1, 1.745, 0.1]], [0.006, 0.01, 0.003], 4, 5)],
      ['luz', facets(new THREE.ConeGeometry(0.026, 0.1, 6).scale(1, 1, 0.5).rotateZ(-s * 1.2).rotateY(s * 0.5)).translate(s * 0.15, 1.7, -0.02)],
    ]),
  ]);
  // Hair like the tail of a comet.
  part('juba', [
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.73, -0.01], [0.146, 0.148, 0.145])(x, y, z), 1.765 - y + Math.max(0, -z) * -1.2), [-0.2, 1.56, -0.2], [0.2, 1.93, 0.17], 0.045)],
    ...Array.from({ length: 11 }, (_, i): Piece => { const a = (i / 10 - 0.5) * 2.4, up = Math.cos(a) * 0.1, x = Math.sin(a) * 0.12, l = 0.26 + roll() * 0.16; return [i % 3 === 1 ? 'clarao' : 'cabelo', strand([[x * 0.8, 1.77 + up * 0.75, 0.05], [x * 1.1, 1.8 + up, -0.12], [x * 1.0, 1.77 + up * 0.9, -0.12 - l * 0.6], [x * 0.7, 1.83 + up * 0.8, -0.12 - l]], [0.03, 0.046, 0.032, 0], 5, 7, false)]; }),
  ]);

  const upper = (): Piece[] => [['camisa', skinOver(limb([0.17, 1.44, 0], [0.23, 1.33, 0], 0.062, 0.058), [0.07, 1.23, -0.09], [0.32, 1.54, 0.09], 0.04)], ['luz', skinOver(limb([0.18, 1.42, 0], [0.29, 1.17, 0], 0.044, 0.035), [0.1, 1.09, -0.07], [0.36, 1.49, 0.07], 0.033)]];
  const lower = (): Piece[] => [['luz', skinOver(melt(0.015, limb([0.29, 1.17, 0], [0.345, 0.94, 0.03], 0.035, 0.026), ball([0.353, 0.885, 0.04], [0.026, 0.045, 0.034])), [0.21, 0.8, -0.05], [0.42, 1.23, 0.11], 0.03)], ['faixa', bare(new THREE.TorusGeometry(0.031, 0.013, 5, 12).rotateX(Math.PI / 2).rotateZ(0.23)).translate(0.335, 0.985, 0.024)],
    ...[-1, 0, 1].map((i): Piece => ['luz', strand([[0.356, 0.86, 0.04 + i * 0.02], [0.36, 0.815, 0.045 + i * 0.022]], [0.012, 0.008], 4, 2)])];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['calcao', skinOver(limb([0.095, 0.92, 0], [0.104, 0.72, 0], 0.092, 0.085), [-0.03, 0.62, -0.13], [0.23, 1.03, 0.13], 0.045)], ['luz', skinOver(limb([0.1, 0.8, 0], [0.11, 0.51, 0.01], 0.062, 0.047), [0, 0.42, -0.1], [0.22, 0.88, 0.1], 0.04)], ['faixa', strand([[0.18, 0.9, 0.02], [0.187, 0.8, 0.02], [0.187, 0.68, 0.01]], [0.01, 0.012, 0.01], 4, 5)]];
  const wing = [0, 1, 2].map((i): Piece => { const a = 0.35 + i * 0.42, l = 0.2 - i * 0.035; return ['pena', feather([0.165, 0.15, -0.03], [0.25, Math.sin(a), -Math.cos(a)], l, 0.075, [1, 0, 0])]; });
  const shin = (): Piece[] => [['luz', skinOver(limb([0.11, 0.51, 0.01], [0.115, 0.13, 0], 0.05, 0.032), [0.03, 0.05, -0.08], [0.2, 0.58, 0.09], 0.036)], ['pena', bare(new THREE.TorusGeometry(0.037, 0.016, 5, 14).rotateX(Math.PI / 2)).translate(0.115, 0.17, 0)],
    ['tenis', skinOver(floorAt(0.025, melt(0.03, ball([0.117, 0.075, 0.0], [0.055, 0.07, 0.075]), ball([0.12, 0.055, 0.11], [0.058, 0.05, 0.1]))), [0.03, -0.02, -0.11], [0.21, 0.18, 0.24], 0.036)],
    ['sola', bare(new THREE.CylinderGeometry(1, 1, 0.034, 18)).scale(0.07, 1, 0.155).translate(0.118, 0.017, 0.055)], ...[0, 1].map((i): Piece => ['pena', strand([[0.075, 0.115 - i * 0.022, 0.055 + i * 0.045], [0.12, 0.13 - i * 0.024, 0.062 + i * 0.045], [0.162, 0.115 - i * 0.022, 0.055 + i * 0.045]], [0.007, 0.008, 0.007], 4, 4)]), ...wing.map(([s, g]): Piece => [s, g.clone()])];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
