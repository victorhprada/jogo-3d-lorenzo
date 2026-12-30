// Nótt, the Night, made in code until her sculpted model is ready: very tall, very calm, in a mantle full of stars that covers every colour there is, with the moon in her hair.
// `aba` are the two halves of the mantle, which open like doors on the gown of dawn she wears under it. buildSteed() makes Hrímfaxi, the horse who drips dew, and buildLantern() the lanterns.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { assemble, ball, bare, dice, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0x6f6aa8, 0.5, 0], cabelo: [0x14122e, 0.45, 0.05], manto: [0x111a4a, 0.75, 0], avesso: [0x3a2f86, 0.7, 0], estrela: [0xfff6d8, 0.3, 0, 1.6], lua: [0xfff3c4, 0.35, 0, 0.9], prata: [0xc9d2ee, 0.25, 0.7],
  rosa: [0xf08aa6, 0.6, 0], ouro: [0xffc35e, 0.55, 0], lilas: [0x9a7be0, 0.6, 0], olho: [0xf4f2ff, 0.25, 0], iris: [0x8fb4ff, 0.2, 0, 0.6], pupila: [0x0b0a1c, 0.1, 0], boca: [0x4b3a78, 0.4, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.05, 0], tronco: [0, 1.1, 0], cabeca: [0, 1.7, 0.01], saia: [0, 1.1, 0], trancas: [0, 1.9, -0.05], 'aba-e': [0.1, 1.5, -0.14],
  'braco-e': [0.19, 1.52, 0], 'antebraco-e': [0.28, 1.22, 0], 'coxa-e': [0.09, 1.0, 0], 'canela-e': [0.1, 0.53, 0.01],
};

export function buildNott() {
  const { model, part, other } = assemble('Nott', LOOKS, JOINTS), roll = dice(17);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const star = (r: number, at: Point) => bare(new THREE.OctahedronGeometry(r)).translate(...at);
  const solid = (g: THREE.BufferGeometry) => { g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; };

  part('quadril', [['lilas', skinOver(ball([0, 1.06, 0], [0.17, 0.14, 0.14]), [-0.3, 0.84, -0.26], [0.3, 1.28, 0.26], 0.075)]]);
  part('tronco', [
    ['lilas', skinOver(melt(0.05, ball([0, 1.24, 0], [0.13, 0.19, 0.1]), ball([0, 1.45, 0.005], [0.175, 0.14, 0.115])), [-0.3, 0.98, -0.22], [0.3, 1.66, 0.22], 0.06)],
    ['pele', skinOver(melt(0.03, limb([0, 1.52, 0], [0, 1.74, 0.012], 0.068, 0.05), ball([0, 1.545, 0.012], [0.13, 0.05, 0.095])), [-0.22, 1.42, -0.15], [0.22, 1.84, 0.18], 0.05)],
    ['prata', bare(new THREE.TorusGeometry(0.142, 0.014, 5, 22).rotateX(Math.PI / 2).scale(1, 1, 0.82)).translate(0, 1.13, 0)], ['lua', gem([0.03, 0.03, 0.012], [0, 1.13, 0.122])],
  ]);
  // --- The gown of dawn: lilac, pink and gold, down to the ground. ---
  const wide = (w: number) => 0.14 + w * 0.17 + w ** 4 * 0.12, fold = (a: number, w: number) => 1 + Math.sin(a * 8) * 0.07 * w;
  const tier = (stuff: Piece[0], from: number, to: number, out: number): Piece => [stuff, sheet((u, w) => { const a = u * Math.PI * 2, k = from + (to - from) * w, r = (wide(k) + out) * fold(a, k); return [Math.sin(a) * r, 1.14 - k * 1.13 + (w === 1 && to < 1 ? Math.abs(Math.sin(a * 6)) * 0.05 : 0), Math.cos(a) * r * 0.9]; }, 32, 3, 0.014)];
  part('saia', [tier('lilas', 0, 0.45, 0.02), tier('rosa', 0.32, 0.75, 0.01), tier('ouro', 0.64, 1, 0)]);

  // --- The mantle, in two halves that meet in front. ---
  const veil = (u: number, w: number): Point => { // u from the middle of the back to the middle of the front
    const a = Math.PI * (1 - u * 0.995), r = 0.25 + w * 0.2 + w ** 3 * 0.1 + (w < 0.12 ? (0.12 - w) * -0.9 : 0), ripple = 1 + Math.sin(u * 15) * 0.05 * w;
    return [Math.sin(a) * (r + 0.09 * Math.sin(Math.min(1, w * 5) * Math.PI / 2) * (1 - w)) * ripple + 0.004 - 0.03 * Math.max(0, 1 - u * 8), 1.63 - w * 1.6 - Math.sin(a) * 0.05 * (1 - w), Math.cos(a) * r * 0.92 * ripple];
  };
  const half = (): Piece[] => {
    const pieces: Piece[] = [['manto', sheet((u, w) => { const [x, y, z] = veil(u, w); return [x, y, z]; }, 18, 8, -0.006)], ['avesso', sheet((u, w) => { const [x, y, z] = veil(1 - u, w); return [x * 0.965, y, z * 0.965]; }, 18, 6, 0.004)]];
    pieces.push(['prata', strand(Array.from({ length: 9 }, (_, k) => veil(1, k / 8)), [0.013, 0.013], 4, 10)], ['prata', strand(Array.from({ length: 10 }, (_, k) => veil(k / 9, 1)), [0.012, 0.012], 4, 14)]);
    for (let i = 0; i < 34; i++) { const [x, y, z] = veil(0.03 + roll() * 0.92, 0.12 + roll() * 0.84), s = 0.007 + roll() ** 3 * 0.02; pieces.push(['estrela', solid(star(s, [x * 1.03, y, z * 1.03]))]); }
    pieces.push(['manto', gem([0.1, 0.06, 0.1], [0.155, 1.555, 0], 9, 6)]);
    return pieces;
  };
  part('aba-e', half()); part('aba-d', other(half()));

  const skull = melt(0.03, ball([0, 1.885, 0.02], [0.112, 0.145, 0.12]), ball([0, 1.79, 0.042], [0.074, 0.07, 0.075]));
  const crescent = strand(Array.from({ length: 11 }, (_, i) => { const a = -2.05 + (i / 10) * 4.1 - 0.95; return [Math.sin(a) * 0.15 + 0.03, 2.18 - Math.cos(a) * 0.15, -0.03] as Point; }), [0.003, 0.02, 0.036, 0.05, 0.058, 0.062, 0.058, 0.05, 0.036, 0.02, 0.003], 7, 20);
  part('cabeca', [
    ['pele', skinOver(skull, [-0.2, 1.68, -0.18], [0.2, 2.1, 0.22], 0.044)], ['pele', strand([[0, 1.9, 0.138], [0, 1.855, 0.17], [0, 1.838, 0.142]], [0.009, 0.015, 0.011], 5, 4)],
    ['boca', gem([0.028, 0.011, 0.012], [0, 1.797, 0.12], 9, 5)], ['boca', gem([0.02, 0.011, 0.012], [0, 1.788, 0.119], 8, 5)], ['lua', crescent], ['estrela', solid(star(0.02, [0, 1.985, 0.135]))],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.033, 0.021, 0.013], [s * 0.05, 1.892, 0.127])], ['iris', gem([0.018, 0.018, 0.008], [s * 0.05, 1.89, 0.137], 9, 6)], ['pupila', gem([0.008, 0.011, 0.005], [s * 0.05, 1.89, 0.144], 7, 5)],
      ['cabelo', gem([0.038, 0.013, 0.016], [s * 0.05, 1.911, 0.126], 9, 4)], ['cabelo', strand([[s * 0.02, 1.943, 0.133], [s * 0.062, 1.957, 0.12], [s * 0.105, 1.94, 0.082]], [0.004, 0.008, 0.002], 4, 5)], ['prata', strand([[s * 0.116, 1.84, 0.02], [s * 0.12, 1.74, 0.025]], [0.004, 0.004], 4, 2)], ['estrela', solid(star(0.02, [s * 0.12, 1.725, 0.026]))],
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.905, -0.012], [0.138, 0.165, 0.145])(x, y, z), z - 0.05 - (y - 1.95) * 0.9), [-0.22, 1.66, -0.23], [0.22, 2.12, 0.2], 0.054)],
  ]);
  // Hair that drifts up at the ends, like smoke at dusk.
  const locks: Piece[] = [];
  for (let i = -4; i <= 4; i++) { const s = i / 4, x = s * 0.12; locks.push(['cabelo', strand([[x * 0.8, 1.94, -0.1], [x * 1.4, 1.74, -0.2], [x * 2 + Math.sin(i * 2) * 0.03, 1.5, -0.36], [x * 2.6, 1.3 + Math.abs(i) * 0.02, -0.52], [x * 3, 1.32 + Math.abs(i) * 0.03, -0.68]], [0.05, 0.058, 0.052, 0.034, 0.002], 6, 10)]); if (i % 2) locks.push(['estrela', solid(star(0.013, [x * 2.05, 1.5, -0.41]))]); }
  part('trancas', locks);

  const upper = (): Piece[] => [['lilas', skinOver(melt(0.03, ball([0.19, 1.5, 0], [0.062, 0.062, 0.06]), limb([0.2, 1.5, 0], [0.28, 1.23, 0], 0.046, 0.044)), [0.06, 1.12, -0.13], [0.4, 1.62, 0.13], 0.052)]];
  const lower = (): Piece[] => [
    ['pele', skinOver(melt(0.02, limb([0.282, 1.22, 0], [0.325, 0.95, 0.03], 0.036, 0.027), ball([0.332, 0.885, 0.035], [0.028, 0.055, 0.022])), [0.16, 0.76, -0.1], [0.44, 1.32, 0.14], 0.042)], ['prata', bare(new THREE.TorusGeometry(0.036, 0.01, 5, 12).rotateX(Math.PI / 2)).translate(0.316, 1.0, 0.024)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.334, 0.86, 0.035 + i * 0.017], [0.338, 0.775, 0.042 + i * 0.022]], [0.012, 0.005], 4, 2)]), ['pele', strand([[0.316, 0.9, 0.058], [0.306, 0.845, 0.082]], [0.011, 0.006], 4, 2)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['lilas', strand([[0.09, 1.0, 0], [0.1, 0.53, 0.01]], [0.07, 0.05], 6, 3)]];
  const shin = (): Piece[] => [['pele', strand([[0.1, 0.55, 0.01], [0.1, 0.1, 0]], [0.044, 0.032], 6, 3)], ['prata', skinOver(floorAt(0, melt(0.02, ball([0.102, 0.042, 0.055], [0.05, 0.046, 0.115]), ball([0.1, 0.075, -0.01], [0.045, 0.05, 0.045]))), [-0.02, -0.09, -0.16], [0.24, 0.2, 0.28], 0.05)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** Hrímfaxi, in real metres, looking at +Z: his body, the mane of frost, and the head apart, with its joint at `neck`, so that he can graze. */
export function buildSteed() {
  const coat = (shape: Parameters<typeof skinOver>[0], a: Point, b: Point) => skinOver(shape, a, b, 0.17);
  const leg = (x: number, z: number, back: number) => melt(0.06, limb([x, 1.75, z], [x, 0.95, z + 0.05 * back], 0.2, 0.13), limb([x, 0.95, z + 0.05 * back], [x, 0.12, z - 0.06 * back], 0.12, 0.11), ball([x, 0.1, z + 0.02], [0.17, 0.12, 0.2]));
  const body = coat(floorAt(0, melt(0.18, ball([0, 2.05, 0], [0.5, 0.55, 1.0]), ball([0, 2.15, 0.75], [0.42, 0.55, 0.5]), ball([0, 2.15, -0.8], [0.46, 0.52, 0.5]), leg(0.27, 0.85, -1), leg(-0.27, 0.85, -1), leg(0.28, -0.95, 1), leg(-0.28, -0.95, 1))), [-0.9, -0.2, -1.6], [0.9, 2.95, 1.6]);
  const neck: Point = [0, 2.45, 0.95], shift = (g: THREE.BufferGeometry) => g.translate(-neck[0], -neck[1], -neck[2]);
  const head = coat(melt(0.12, limb([0, 2.35, 0.9], [0, 3.35, 1.65], 0.38, 0.22), limb([0, 3.4, 1.65], [0, 2.95, 2.35], 0.25, 0.16), limb([0.12, 3.6, 1.6], [0.15, 3.9, 1.58], 0.08, 0.03), limb([-0.12, 3.6, 1.6], [-0.15, 3.9, 1.58], 0.08, 0.03)), [-0.7, 1.75, 0.35], [0.7, 4.15, 2.75]);
  const mane: THREE.BufferGeometry[] = [], roll = dice(3);
  for (let i = 0; i < 9; i++) { const t = i / 8, y = 2.65 + t * 1.05, z = 0.68 + t * 0.72; mane.push(strand([[0, y + 0.08, z], [0.26, y - 0.05, z - 0.18], [0.42, y - 0.5 - roll() * 0.25, z - 0.22]], [0.09, 0.1, 0.01], 5, 5)); }
  const eyes = [1, -1].map((s) => bare(new THREE.SphereGeometry(0.055, 8, 6)).translate(s * 0.2, 3.36, 1.82));
  const tail = [strand([[0, 2.4, -1.25], [0, 2.45, -1.6], [0.05, 1.8, -1.85], [0.1, 0.9, -1.8]], [0.09, 0.17, 0.19, 0.02], 7, 10)];
  return { neck, body, tail: tail[0], head: shift(head), mane: shift(mergeGeometries(mane)!), eyes: shift(mergeGeometries(eyes)!) };
}

/** A lantern as tall as a lamp post, in real metres: the post with its cage, and the flame, one metre high, which the duel scales. */
export function buildLantern(tall: number) {
  const bars = Array.from({ length: 4 }, (_, i) => { const a = (i / 4) * Math.PI * 2 + 0.785; return bare(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 4)).translate(Math.cos(a) * 0.36, tall, Math.sin(a) * 0.36); });
  const post = mergeGeometries([
    bare(new THREE.CylinderGeometry(0.07, 0.11, tall - 0.5, 7)).translate(0, (tall - 0.5) / 2, 0), bare(new THREE.CylinderGeometry(0.4, 0.55, 0.22, 8)).translate(0, 0.11, 0),
    bare(new THREE.CylinderGeometry(0.42, 0.3, 0.12, 8)).translate(0, tall - 0.5, 0), bare(new THREE.ConeGeometry(0.56, 0.42, 8)).translate(0, tall + 0.66, 0), bare(new THREE.SphereGeometry(0.09, 7, 5)).translate(0, tall + 0.92, 0), ...bars,
  ])!;
  const flame = skinOver(melt(0.1, ball([0, 0.3, 0], [0.24, 0.28, 0.24]), limb([0, 0.4, 0], [0, 0.92, 0], 0.14, 0.02)), [-0.35, -0.08, -0.35], [0.35, 1.05, 0.35], 0.09);
  return { post, flame };
}
