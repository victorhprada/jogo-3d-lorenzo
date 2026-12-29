// The Iara, made in code like thrym.ts until her sculpted model is ready. Half girl, half fish: green hair down to the tail, flowers in it, a tunic of scales, and a mirror with the shell of a turtle for a back.
// `rolo` is the tail, `saia` the wave she stands on, on dry land too; the game flattens it into a puddle when she comes down to see who is not looking.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xa8623a, 0.6, 0], cabelo: [0x1f7a4a, 0.55, 0], mecha: [0x46b36a, 0.5, 0], escama: [0x149a8e, 0.3, 0.35], barriga: [0xbfe8c8, 0.4, 0.1], nadadeira: [0x3fd6c0, 0.35, 0.1], ouro: [0xe8b64a, 0.3, 0.9],
  olho: [0xfdf8ee, 0.2, 0], iris: [0x1fb884, 0.2, 0, 0.5], pupila: [0x10201a, 0.1, 0], boca: [0xb5433f, 0.45, 0], flor: [0xff6fa3, 0.7, 0], miolo: [0xffd84a, 0.7, 0], espelho: [0xcff2ff, 0.05, 0.6, 0.5], casco: [0x6b5a2a, 0.5, 0], agua: [0x2f9fd0, 0.12, 0.1], espuma: [0xeafcff, 0.5, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.98, 0], tronco: [0, 1.04, 0], cabeca: [0, 1.52, 0.01], rolo: [0, 0.94, 0], saia: [0, 0.36, 0], capa: [0, 1.6, -0.09],
  'braco-e': [0.185, 1.39, 0], 'antebraco-e': [0.27, 1.13, 0.0],
};

export function buildIara() {
  const { model, part, other } = assemble('Iara', LOOKS, JOINTS), roll = dice(23);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const flower = (at: Point, size: number, stuff: Piece[0] = 'flor'): Piece[] => [...[0, 1, 2, 3, 4].map((i): Piece => { const a = i * 1.257; return [stuff, gem([size * 0.55, size * 0.55, size * 0.25], [at[0] + Math.cos(a) * size * 0.75, at[1] + Math.sin(a) * size * 0.75, at[2]], 6, 4)]; }), ['miolo', gem([size * 0.4, size * 0.4, size * 0.35], [at[0], at[1], at[2] + size * 0.15], 6, 4)]];

  part('quadril', [
    ['escama', skinOver(ball([0, 0.97, 0], [0.19, 0.13, 0.145]), [-0.28, 0.78, -0.22], [0.28, 1.14, 0.22], 0.065)],
    // Little fins, like a skirt, and a string of gold over them.
    ...Array.from({ length: 10 }, (_, i): Piece => { const a = (i / 10) * Math.PI * 2 + 0.3, x = Math.sin(a), z = Math.cos(a); return ['nadadeira', strand([[x * 0.165, 1.03, z * 0.13], [x * 0.225, 0.94, z * 0.185], [x * 0.27, 0.82, z * 0.23]], [0.05, 0.05, 0], 4, 4, false)]; }),
    ['ouro', bare(new THREE.TorusGeometry(0.172, 0.014, 5, 24).rotateX(Math.PI / 2).scale(1, 1, 0.8)).translate(0, 1.045, 0)], ['ouro', gem([0.03, 0.03, 0.016], [0, 1.035, 0.142], 8, 6)],
  ]);
  const bust = melt(0.05, ball([0, 1.13, 0], [0.135, 0.14, 0.1]), ball([0, 1.31, 0], [0.168, 0.14, 0.108]), limb([0, 1.4, 0], [0, 1.52, 0.01], 0.075, 0.052));
  part('tronco', [
    ['pele', skinOver(bust, [-0.26, 0.96, -0.18], [0.26, 1.6, 0.18], 0.052)],
    ['escama', skinOver((x, y, z) => Math.max(bust(x, y, z) - 0.014, y - 1.385 - Math.abs(x) * 0.12, 0.98 - y), [-0.28, 0.94, -0.2], [0.28, 1.46, 0.2], 0.048)],
    ['ouro', strand([[-0.1, 1.455, 0.045], [-0.05, 1.41, 0.1], [0, 1.395, 0.115], [0.05, 1.41, 0.1], [0.1, 1.455, 0.045]], [0.009, 0.01, 0.01, 0.01, 0.009], 4, 8)], ['espelho', gem([0.024, 0.03, 0.014], [0, 1.37, 0.122], 8, 6)],
    ...[-1, 1].map((s): Piece => ['nadadeira', facets(new THREE.ConeGeometry(0.05, 0.12, 5).scale(1, 1, 0.4).rotateZ(-s * 1.1).translate(s * 0.2, 1.42, 0))]),
  ]);

  const skull = melt(0.03, ball([0, 1.69, 0.02], [0.118, 0.135, 0.122]), ball([0, 1.605, 0.045], [0.078, 0.062, 0.078]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.18, 1.5, -0.16], [0.18, 1.88, 0.2], 0.04)], ['pele', strand([[0, 1.69, 0.142], [0, 1.66, 0.162], [0, 1.65, 0.14]], [0.01, 0.015, 0.012], 5, 4)],
    ['boca', gem([0.03, 0.013, 0.012], [0, 1.612, 0.126], 10, 5)], ['boca', gem([0.022, 0.012, 0.012], [0, 1.602, 0.125], 8, 5)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.032, 0.03, 0.013], [s * 0.05, 1.7, 0.128])], ['iris', gem([0.018, 0.022, 0.008], [s * 0.048, 1.7, 0.138], 9, 6)], ['pupila', gem([0.009, 0.012, 0.005], [s * 0.048, 1.7, 0.145], 7, 5)], ['olho', gem([0.004, 0.005, 0.003], [s * 0.048 + 0.006, 1.708, 0.149], 5, 3)],
      ['pupila', strand([[s * 0.018, 1.722, 0.136], [s * 0.052, 1.736, 0.134], [s * 0.093, 1.718, 0.108]], [0.005, 0.008, 0.003], 4, 5)], ['cabelo', strand([[s * 0.018, 1.76, 0.136], [s * 0.055, 1.775, 0.128], [s * 0.095, 1.757, 0.1]], [0.006, 0.009, 0.003], 4, 5)],
      ['nadadeira', facets(new THREE.ConeGeometry(0.035, 0.13, 5).scale(1, 1, 0.35).rotateZ(-s * 1.15).translate(s * 0.165, 1.71, 0.005))], // ears like fins
      // Hair parted in the middle, over the shoulders in front.
      ...[0, 1, 2].map((i): Piece => [i === 1 ? 'mecha' : 'cabelo', strand([[s * 0.01, 1.835, 0.07 - i * 0.05], [s * 0.1, 1.81, 0.09 - i * 0.045], [s * 0.148, 1.68, 0.07 - i * 0.045], [s * (0.16 + i * 0.01), 1.5, 0.09 - i * 0.03], [s * (0.14 + i * 0.02), 1.3, 0.13 - i * 0.03], [s * (0.13 + i * 0.03), 1.08, 0.14 - i * 0.04]], [0.022, 0.04, 0.042, 0.042, 0.04, 0.006], 5, 9, false)]),
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.7, 0.0], [0.146, 0.158, 0.145])(x, y, z), z - 0.045 - (y - 1.74) * 0.8), [-0.2, 1.5, -0.19], [0.2, 1.9, 0.16], 0.05)],
    ...flower([0.115, 1.8, 0.085], 0.036), ...flower([0.15, 1.745, 0.06], 0.024, 'espuma'), ...flower([-0.12, 1.79, 0.08], 0.026),
  ]);
  // The hair down her back: a wide, wavy fall.
  part('capa', [
    ['cabelo', sheet((u, w) => { const a = (u - 0.5) * 2, wide = 0.13 + w * 0.15; return [a * wide + Math.sin(w * 9 + u * 3) * 0.014, 1.72 - w * (1.0 - Math.abs(a) * 0.14 - Math.abs(Math.sin(u * 14)) * 0.05), -0.1 - Math.sin(w * 2.4) * 0.09 + a * a * 0.06 + Math.sin(u * 19 + w * 3) * 0.014]; }, 20, 12, 0.03)],
    ...Array.from({ length: 6 }, (_, i): Piece => { const a = (i - 2.5) / 2.5, x = a * 0.13; return [i % 2 ? 'mecha' : 'cabelo', strand([[x * 0.7, 1.74, -0.125], [x * 1.3, 1.4, -0.2], [x * 1.9 + roll() * 0.03, 1.05, -0.215], [x * 2.1, 0.76 + Math.abs(a) * 0.12, -0.15]], [0.03, 0.04, 0.038, 0], 4, 8, false)]; }),
    ...flower([0.1, 1.3, -0.24], 0.03, 'espuma'),
  ]);

  // --- The tail: down into the wave, and up again behind her. ---
  const line: [Point, Point, Point, Point, Point] = [[0, 0.97, 0], [0, 0.66, 0.1], [0, 0.4, 0.03], [0, 0.34, -0.28], [0, 0.52, -0.52]];
  const fluke = (s: number): Piece => ['nadadeira', sheet((u, w) => [s * (0.02 + w * 0.3 * (0.5 + u * 0.5)), 0.52 + (1 - u) * w * 0.14 + w * 0.1 + Math.sin(u * 9) * 0.008, -0.5 - u * 0.12 - w * 0.13 * (0.3 + u)], 7, 6, 0.018)];
  part('rolo', [
    ['escama', strand(line, [0.165, 0.145, 0.115, 0.075, 0.035], 12, 20)], ['barriga', strand([[0, 0.93, 0.075], [0, 0.66, 0.155], [0, 0.42, 0.085]], [0.09, 0.1, 0.07], 8, 9)],
    fluke(1), fluke(-1), ...[1, -1].map((s): Piece => ['nadadeira', strand([[s * 0.12, 0.66, 0.08], [s * 0.23, 0.6, 0.06], [s * 0.3, 0.68, -0.02]], [0.045, 0.045, 0], 4, 5, false)]),
  ]);
  part('saia', [
    ['agua', skinOver(melt(0.12, ball([0, 0.13, 0], [0.42, 0.13, 0.4]), ball([0, 0.26, 0], [0.27, 0.14, 0.26])), [-0.56, -0.04, -0.54], [0.56, 0.48, 0.54], 0.1)],
    ...Array.from({ length: 7 }, (_, i): Piece => { const a = i * 0.9, r = 0.36, at = (t: number, k: number, y: number): Point => [Math.cos(a + t) * r * k, y, Math.sin(a + t) * r * k]; return [i % 3 === 2 ? 'espuma' : 'agua', strand([at(0, 1.05, 0.05), at(0.45, 1.12, 0.24), at(0.9, 1.0, 0.4), at(1.2, 0.8, 0.42)], [0.07, 0.065, 0.045, 0.012], 5, 7)]; }),
    ...Array.from({ length: 12 }, (_, i): Piece => { const a = i * 0.524, r = 0.44 + roll() * 0.05; return ['espuma', gem([0.045, 0.035, 0.045], [Math.cos(a) * r, 0.05, Math.sin(a) * r], 6, 4)]; }),
  ]);

  const upper = (): Piece[] => [['pele', skinOver(limb([0.18, 1.39, 0], [0.27, 1.13, 0], 0.052, 0.04), [0.08, 1.04, -0.09], [0.36, 1.48, 0.09], 0.036)], ['ouro', bare(new THREE.TorusGeometry(0.05, 0.011, 5, 14).rotateX(1.25).rotateZ(0.33)).translate(0.228, 1.255, 0)]];
  const lower = (): Piece[] => [['pele', skinOver(melt(0.015, limb([0.27, 1.13, 0], [0.31, 0.9, 0.03], 0.039, 0.028), ball([0.318, 0.85, 0.035], [0.03, 0.045, 0.02])), [0.18, 0.76, -0.07], [0.4, 1.2, 0.12], 0.033)], ['nadadeira', strand([[0.31, 1.06, -0.02], [0.345, 0.99, -0.07], [0.36, 0.92, -0.14]], [0.02, 0.035, 0], 4, 4, false)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.318 + i * 0.004, 0.83, 0.035 + i * 0.016], [0.322, 0.785, 0.04 + i * 0.02]], [0.011, 0.007], 4, 2)]), ['ouro', bare(new THREE.TorusGeometry(0.034, 0.009, 5, 12).rotateX(Math.PI / 2)).translate(0.307, 0.92, 0.028)]];
  part('braco-e', upper()); part('braco-d', other(upper()));
  // The mirror, held by its handle.
  const glass = (r: number, deep: number, z: number) => bare(new THREE.SphereGeometry(1, 16, 8)).scale(r * 0.85, r, deep).translate(0.32, 0.6, 0.045 + z);
  part('antebraco-e', [...lower(), ['ouro', strand([[0.32, 0.87, 0.045], [0.32, 0.74, 0.045]], [0.014, 0.018], 6, 3)], ['ouro', bare(new THREE.TorusGeometry(0.14, 0.018, 6, 22).scale(0.85, 1, 1)).translate(0.32, 0.6, 0.045)], ['espelho', glass(0.135, 0.012, 0.004)], ['casco', glass(0.135, 0.05, -0.012)]]);
  part('antebraco-d', other(lower()));
  return model;
}
