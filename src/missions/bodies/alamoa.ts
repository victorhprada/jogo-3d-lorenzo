// The Alamoa, the lady of light, made in code until her sculpted model is ready: very tall, in a gown striped like a lighthouse, with the gallery of one for a tiara and hair that floats as if she stood in the wind of the open sea.
// `farol-d` is the lamp on the palm of her hand; it is made hanging from the palm, so that it stands up when the hand does. buildMirror() makes the mirrors of the ballroom.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xffdcc4, 0.45, 0, 0.1], cabelo: [0xffe6a6, 0.4, 0.05, 0.28], vestido: [0xfdf6ea, 0.6, 0, 0.08], corpete: [0xff8c78, 0.55, 0, 0.05], ouro: [0xf2c25a, 0.3, 0.75], luz: [0xfff3c0, 0.3, 0, 3], perola: [0xfffaf0, 0.2, 0, 0.5],
  olho: [0xffffff, 0.2, 0, 0.2], iris: [0x3fb6c9, 0.2, 0, 0.5], pupila: [0x12202a, 0.1, 0], boca: [0xe0524e, 0.35, 0], cilio: [0x7a5230, 0.6, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.05, 0], tronco: [0, 1.1, 0], cabeca: [0, 1.7, 0.01], saia: [0, 1.1, 0], trancas: [0, 1.93, -0.04],
  'braco-e': [0.19, 1.52, 0], 'antebraco-e': [0.28, 1.22, 0], 'farol-e': [0.336, 0.82, 0.04], 'coxa-e': [0.09, 1.0, 0], 'canela-e': [0.1, 0.53, 0.01],
};

export function buildAlamoa() {
  const { model, part, other } = assemble('Alamoa', LOOKS, JOINTS), roll = dice(31);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const drum = (r0: number, r1: number, low: number, high: number, at: Point = [0, 0, 0], sides = 10) => bare(new THREE.CylinderGeometry(r1, r0, high - low, sides)).translate(at[0], (low + high) / 2, at[2]);

  part('quadril', [['vestido', skinOver(ball([0, 1.06, 0], [0.17, 0.14, 0.14]), [-0.3, 0.84, -0.26], [0.3, 1.28, 0.26], 0.075)]]);
  part('tronco', [
    ['corpete', skinOver(melt(0.05, ball([0, 1.23, 0], [0.125, 0.2, 0.1]), ball([0, 1.43, 0.01], [0.17, 0.12, 0.115])), [-0.3, 0.96, -0.22], [0.3, 1.62, 0.22], 0.058)],
    ['pele', skinOver(melt(0.03, limb([0, 1.5, 0], [0, 1.74, 0.012], 0.068, 0.048), ball([0, 1.535, 0.005], [0.155, 0.055, 0.095])), [-0.25, 1.4, -0.17], [0.25, 1.86, 0.2], 0.05)],
    ['ouro', bare(new THREE.TorusGeometry(0.142, 0.016, 5, 22).rotateX(Math.PI / 2).scale(1, 1, 0.84)).translate(0, 1.12, 0)], ['luz', gem([0.03, 0.03, 0.014], [0, 1.12, 0.128])],
    // A frill around the neckline, and a string of pearls.
    ['vestido', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.155 + w * 0.05 + Math.sin(a * 14) * 0.012 * w; return [Math.sin(a) * r * 1.18, 1.5 - w * 0.075 - Math.max(0, Math.cos(a)) * 0.035, Math.cos(a) * r * 0.82]; }, 42, 2, 0.01)],
    ...Array.from({ length: 11 }, (_, i): Piece => { const a = (i - 5) * 0.27; return ['perola', gem([0.013, 0.013, 0.013], [Math.sin(a) * 0.092, 1.575 - Math.cos(a) * 0.035, 0.012 + Math.cos(a) * 0.088], 6, 5)]; }),
  ]);
  // --- The gown: a lighthouse from the waist down. The skin paints the stripe that winds around it. ---
  const wide = (w: number) => 0.145 + w * 0.2 + w ** 4 * 0.13, fold = (a: number, w: number) => 1 + Math.sin(a * 9) * 0.05 * w;
  part('saia', [
    ['vestido', sheet((u, w) => { const a = u * Math.PI * 2, r = wide(w) * fold(a, w); return [Math.sin(a) * r, 1.13 - w * 1.12, Math.cos(a) * r * 0.92]; }, 40, 9, 0.016)],
    ['ouro', strand(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2, r = wide(1) * fold(a, 1); return [Math.sin(a) * r, 0.03, Math.cos(a) * r * 0.92] as Point; }), [0.016, 0.016], 4, 48)],
    // The train, which the sea wind lifts.
    ...[1, -1].map((s): Piece => ['corpete', sheet((u, w) => [s * (0.1 + u * 0.13 + w * 0.16), 1.13 - w * 1.05 + u * 0.02, -0.12 - w * 0.28 - w * w * 0.12 - Math.sin(u * Math.PI) * 0.05 * (1 + w)], 5, 8, 0.012)]),
    ['corpete', gem([0.09, 0.06, 0.05], [0.07, 1.12, -0.16], 8, 6)], ['corpete', gem([0.09, 0.06, 0.05], [-0.07, 1.12, -0.16], 8, 6)],
  ]);

  const skull = melt(0.03, ball([0, 1.885, 0.02], [0.112, 0.14, 0.12]), ball([0, 1.79, 0.042], [0.076, 0.07, 0.076]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.2, 1.68, -0.18], [0.2, 2.1, 0.22], 0.044)], ['pele', strand([[0, 1.89, 0.138], [0, 1.852, 0.168], [0, 1.838, 0.142]], [0.008, 0.015, 0.011], 5, 4)],
    ['boca', gem([0.031, 0.012, 0.012], [0, 1.8, 0.12], 9, 5)], ['boca', gem([0.023, 0.013, 0.012], [0, 1.789, 0.12], 8, 5)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.034, 0.025, 0.013], [s * 0.05, 1.89, 0.127])], ['iris', gem([0.019, 0.02, 0.008], [s * 0.05, 1.889, 0.137], 9, 6)], ['pupila', gem([0.009, 0.012, 0.005], [s * 0.05, 1.889, 0.144], 7, 5)],
      ['cilio', gem([0.039, 0.01, 0.016], [s * 0.05, 1.914, 0.126], 9, 4)], ['cilio', strand([[s * 0.08, 1.91, 0.125], [s * 0.1, 1.925, 0.115]], [0.006, 0.001], 4, 2)], ['cilio', strand([[s * 0.02, 1.948, 0.132], [s * 0.062, 1.966, 0.118], [s * 0.104, 1.945, 0.08]], [0.004, 0.008, 0.002], 4, 5)],
      ['ouro', strand([[s * 0.116, 1.84, 0.02], [s * 0.12, 1.78, 0.025]], [0.004, 0.004], 4, 2)], ['perola', gem([0.018, 0.022, 0.018], [s * 0.12, 1.765, 0.026], 7, 6)],
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.905, -0.012], [0.14, 0.165, 0.148])(x, y, z), z - 0.055 - (y - 1.955) * 0.9), [-0.22, 1.66, -0.23], [0.22, 2.12, 0.2], 0.054)],
    // The gallery of a lighthouse for a tiara, with its rays.
    ['ouro', drum(0.095, 0.105, 2.035, 2.06, [0, 0, -0.01], 12)], ['luz', drum(0.05, 0.05, 2.06, 2.13, [0, 0, -0.01], 8)], ['ouro', bare(new THREE.ConeGeometry(0.075, 0.07, 8)).translate(0, 2.165, -0.01)], ['ouro', gem([0.013, 0.013, 0.013], [0, 2.205, -0.01], 6, 5)],
    ...Array.from({ length: 7 }, (_, i): Piece => { const a = (i - 3) * 0.42; return ['luz', facets(new THREE.ConeGeometry(0.013, 0.13 - Math.abs(i - 3) * 0.018, 4).translate(0, 0.17, 0).rotateZ(-a).translate(0, 2.05, -0.03))]; }),
  ]);
  // Hair that floats up and away.
  const locks: Piece[] = [];
  for (let i = -5; i <= 5; i++) { const s = i / 5, x = s * 0.11, up = (i % 2 ? 0.1 : -0.04) + roll() * 0.06; locks.push(['cabelo', strand([[x, 1.97, -0.09], [x * 1.9, 1.86, -0.24], [x * 3.1, 1.74 + up * 0.6, -0.42], [x * 4.1 + Math.sin(i * 2) * 0.03, 1.76 + up, -0.62], [x * 4.6, 1.86 + up * 1.6, -0.8]], [0.05, 0.056, 0.047, 0.03, 0.002], 6, 11)]); }
  for (const s of [1, -1]) locks.push(['cabelo', strand([[s * 0.1, 2.0, 0.05], [s * 0.15, 1.86, 0.03], [s * 0.2, 1.7, -0.06], [s * 0.3, 1.62, -0.16]], [0.03, 0.038, 0.03, 0.002], 6, 9)]);
  part('trancas', locks);

  const upper = (): Piece[] => [['corpete', skinOver(ball([0.205, 1.49, 0], [0.085, 0.085, 0.082]), [0.06, 1.34, -0.14], [0.36, 1.64, 0.14], 0.055)], ['pele', skinOver(limb([0.21, 1.46, 0], [0.28, 1.23, 0], 0.046, 0.042), [0.1, 1.12, -0.12], [0.4, 1.58, 0.12], 0.05)]];
  const lower = (): Piece[] => [
    ['vestido', skinOver(melt(0.02, limb([0.282, 1.23, 0], [0.322, 0.96, 0.028], 0.044, 0.036)), [0.16, 0.84, -0.1], [0.44, 1.34, 0.14], 0.045)], ['ouro', bare(new THREE.TorusGeometry(0.04, 0.01, 5, 12).rotateX(Math.PI / 2)).translate(0.324, 0.95, 0.029)],
    ['pele', skinOver(ball([0.332, 0.885, 0.035], [0.03, 0.06, 0.024]), [0.25, 0.78, -0.05], [0.42, 0.99, 0.12], 0.034)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.334, 0.86, 0.035 + i * 0.017], [0.338, 0.775, 0.042 + i * 0.022]], [0.012, 0.005], 4, 2)]), ['pele', strand([[0.316, 0.9, 0.058], [0.306, 0.845, 0.082]], [0.011, 0.006], 4, 2)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  // The lamp, upside down: the hand holds its floor.
  const hand: Point = [0.336, 0, 0.04], post = (i: number): Piece => { const a = (i / 6) * Math.PI * 2; return ['ouro', bare(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 4)).translate(hand[0] + Math.sin(a) * 0.075, 0.7, hand[2] + Math.cos(a) * 0.075)]; };
  part('farol-d', other([
    ['ouro', drum(0.1, 0.1, 0.78, 0.805, hand, 12)], ['ouro', drum(0.055, 0.04, 0.8, 0.83, hand, 8)], ['luz', gem([0.056, 0.075, 0.056], [hand[0], 0.7, hand[2]], 10, 8)], ...Array.from({ length: 6 }, (_, i) => post(i)),
    ['corpete', bare(new THREE.ConeGeometry(0.1, 0.09, 12).rotateX(Math.PI)).translate(hand[0], 0.575, hand[2])], ['ouro', gem([0.016, 0.016, 0.016], [hand[0], 0.525, hand[2]], 6, 5)],
  ] satisfies Piece[]));
  const thigh = (): Piece[] => [['vestido', strand([[0.09, 1.0, 0], [0.1, 0.53, 0.01]], [0.07, 0.05], 6, 3)]];
  const shin = (): Piece[] => [['pele', strand([[0.1, 0.55, 0.01], [0.1, 0.1, 0]], [0.044, 0.032], 6, 3)], ['ouro', skinOver(floorAt(0, melt(0.02, ball([0.102, 0.042, 0.055], [0.05, 0.046, 0.115]), ball([0.1, 0.075, -0.01], [0.045, 0.05, 0.045]))), [-0.02, -0.09, -0.16], [0.24, 0.2, 0.28], 0.05)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** A mirror of the ballroom, in real metres, looking at +Z: `half` its half width, `tall` its height. */
export function buildMirror(half: number, tall: number) {
  const mid = tall / 2 + 0.25, up = tall / 2 - 0.2, ring = (r: number, thick: number, sides: number) => new THREE.TorusGeometry(1, thick / r, 6, sides);
  const frame = mergeGeometries([
    bare(ring(half, 0.17, 30)).scale(half, up, 1.0).translate(0, mid, 0),
    ...[1, -1].flatMap((s) => [bare(new THREE.CylinderGeometry(0.1, 0.13, mid + 0.4, 7)).translate(s * (half + 0.28), (mid + 0.4) / 2, 0), bare(new THREE.SphereGeometry(0.18, 8, 6)).translate(s * (half + 0.28), mid + 0.5, 0), bare(new THREE.BoxGeometry(0.22, 0.2, 1.7)).translate(s * (half + 0.28), 0.1, 0), bare(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6).rotateZ(Math.PI / 2)).translate(s * (half + 0.12), mid, 0)]),
    bare(new THREE.CylinderGeometry(0.08, 0.08, half * 2 + 0.5, 6).rotateZ(Math.PI / 2)).translate(0, 0.3, 0),
    ...[-1, 0, 1].map((i) => bare(new THREE.SphereGeometry(0.2 - Math.abs(i) * 0.05, 8, 6)).translate(i * 0.42, mid + up + 0.12 - Math.abs(i) * 0.12, 0)),
  ])!;
  const oval = (z: number, turn: number) => new THREE.CircleGeometry(1, 32).rotateY(turn).scale(half, up, 1).translate(0, mid, z);
  return { frame, glass: oval(0.05, 0), back: oval(-0.05, Math.PI) };
}
