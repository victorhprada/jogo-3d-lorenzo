// Rán, made in code like thrym.ts until her sculpted model is ready: the grandmother of the waves, very tall and very well dressed, in a gown that ends in foam, with a necklace of buoys and somebody's lost umbrella for a hairpin.
// `saia` is the gown, `trancas` her hair, `capa` the net on her back and `teia` the one she gets tangled in. buildNet() makes the net she casts, with a hole in it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { assemble, ball, bare, dice, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0x9fd3cc, 0.45, 0], cabelo: [0x0f5560, 0.4, 0.05], mecha: [0x2f9a94, 0.4, 0.05], mar: [0x17507e, 0.5, 0.05], onda: [0x2f8fb0, 0.45, 0.05], espuma: [0xf2fbfa, 0.8, 0], corda: [0xe6d3a0, 0.9, 0], boia: [0xff6426, 0.35, 0], coral: [0xff7a68, 0.6, 0],
  perola: [0xfff4ea, 0.15, 0.1], ferro: [0x4c5560, 0.4, 0.8], olho: [0xfbfffd, 0.2, 0], iris: [0xf0a52c, 0.2, 0], pupila: [0x10202a, 0.1, 0], boca: [0x9a3e58, 0.4, 0], tecido: [0xffc93c, 0.7, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.0, 0], tronco: [0, 1.06, 0], cabeca: [0, 1.6, 0.01], saia: [0, 1.04, 0], capa: [0, 1.46, -0.1], trancas: [0, 1.76, -0.06], teia: [0, 1.1, 0],
  'braco-e': [0.2, 1.43, 0], 'antebraco-e': [0.3, 1.15, 0], 'coxa-e': [0.1, 0.94, 0], 'canela-e': [0.11, 0.5, 0.01],
};

export function buildRan() {
  const { model, part, other } = assemble('Ran', LOOKS, JOINTS), roll = dice(41);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

  part('quadril', [['mar', skinOver(ball([0, 1.0, 0], [0.18, 0.14, 0.15]), [-0.3, 0.78, -0.26], [0.3, 1.22, 0.26], 0.075)]]);
  const bust = melt(0.05, ball([0, 1.16, 0], [0.14, 0.17, 0.108]), ball([0, 1.35, 0.005], [0.185, 0.14, 0.12]));
  const beads: Piece[] = [];
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3, r = 0.17 + Math.cos(a) * 0.012; beads.push([i % 2 ? 'espuma' : 'boia', gem([0.034, 0.034, 0.034], [Math.sin(a) * r, 1.49 - Math.cos(a) * 0.13 + Math.abs(a) * 0.012, 0.02 + Math.cos(a) * 0.135], 8, 5)]); }
  part('tronco', [
    ['mar', skinOver(bust, [-0.3, 0.92, -0.22], [0.3, 1.56, 0.22], 0.06)], ['pele', skinOver(melt(0.03, limb([0, 1.42, 0], [0, 1.62, 0.012], 0.074, 0.054), ball([0, 1.445, 0.015], [0.14, 0.055, 0.1])), [-0.22, 1.32, -0.15], [0.22, 1.72, 0.18], 0.05)], ...beads,
    // A belt of rope, with what the tide brought this week.
    ['corda', bare(new THREE.TorusGeometry(0.152, 0.02, 5, 22).rotateX(Math.PI / 2).scale(1, 1, 0.82)).translate(0, 1.07, 0)], ['corda', strand([[0.1, 1.06, 0.1], [0.13, 0.98, 0.14], [0.12, 0.9, 0.16]], [0.014, 0.014, 0.014], 5, 5)],
    ['ferro', bare(new THREE.TorusGeometry(0.03, 0.009, 5, 12, Math.PI * 1.4).rotateZ(-2.6)).translate(0.12, 0.855, 0.165)], ['tecido', bare(new THREE.BoxGeometry(0.05, 0.1, 0.016).rotateZ(0.2)).translate(-0.1, 0.98, 0.14)], ['coral', strand([[-0.125, 0.99, 0.155], [-0.1, 0.965, 0.165], [-0.075, 0.99, 0.155]], [0.007, 0.007, 0.007], 4, 4)], // a hook, and a flip-flop without a pair
  ]);
  // --- The gown: waves that get lighter, and foam where it touches the ground. ---
  const wide = (w: number) => 0.15 + w * 0.14 + w ** 4 * 0.17, fold = (a: number, w: number) => 1 + Math.sin(a * 7 + w * 3) * 0.07 * w;
  const tier = (stuff: Piece[0], from: number, to: number, out: number): Piece => [stuff, sheet((u, w) => { const a = u * Math.PI * 2, k = from + (to - from) * w, scallop = w === 1 ? Math.abs(Math.sin(a * 5.5)) * 0.045 : 0, r = (wide(k) + out * (0.4 + w)) * fold(a, k); return [Math.sin(a) * r, 1.08 - k * 1.03 + scallop, Math.cos(a) * r * 0.88]; }, 33, 3, 0.016)];
  const foam: Piece[] = [];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, k = 0.97 - (i % 2) * 0.03, r = wide(k) * fold(a, k) + 0.012, s = 0.036 + roll() * 0.024; foam.push(['espuma', gem([s, s * 0.85, s], [Math.sin(a) * r, 1.1 - k * 1.03, Math.cos(a) * r * 0.88], 6, 4)]); }
  part('saia', [tier('mar', 0, 0.62, 0.012), tier('onda', 0.4, 0.86, 0.008), tier('espuma', 0.72, 1, 0.002), ...foam]);

  // --- A net over her shoulders, down to the floor behind her. ---
  const back = (u: number, w: number): Point => { const a = (u - 0.5) * (2.5 - w * 0.5), r = 0.21 + w * 0.2 + w ** 3 * 0.12; return [Math.sin(a) * r * 1.05, 1.5 - w * 1.28 - Math.cos(a * 1.2) * 0.04, -Math.cos(a) * r * 0.86 + 0.02]; };
  const cape: Piece[] = [];
  for (let i = -4; i < 8; i++) for (const way of [1, -1]) {
    const line: Point[] = [];
    for (let k = 0; k <= 8; k++) { const w = k / 8, u = i / 8 + w * 0.5, v = way > 0 ? u : 1 - u; if (v >= 0 && v <= 1) line.push(back(v, w)); }
    if (line.length > 1) cape.push(['corda', strand(line, [0.0075, 0.0075], 3, line.length - 1, false)]);
  }
  for (let i = 0; i <= 8; i++) cape.push([i % 2 ? 'espuma' : 'boia', gem([0.024, 0.024, 0.024], back(i / 8, 1), 6, 4)]);
  part('capa', [...cape, ['corda', strand(Array.from({ length: 9 }, (_, i) => back(i / 8, 0)), [0.014, 0.014], 5, 14)]]);

  const skull = melt(0.03, ball([0, 1.775, 0.02], [0.12, 0.145, 0.125]), ball([0, 1.675, 0.045], [0.08, 0.07, 0.08]));
  const fin = (s: number): Piece => ['mecha', sheet((u, w) => { const a = 0.9 - u * 1.8; return [s * (0.115 + w * 0.075 * (1 - Math.abs(u - 0.5) * 0.5)), 1.765 + Math.sin(a) * (0.03 + w * 0.07), 0.0 - Math.cos(a) * w * 0.05]; }, 5, 1, 0.01)];
  const crown: Piece[] = [];
  for (let i = -3; i <= 3; i++) { const a = i * 0.36, h = 0.13 - Math.abs(i) * 0.018, x = Math.sin(a) * 0.14, z = 0.02 + Math.cos(a) * 0.115, y = 1.895 - Math.abs(i) * 0.007; crown.push(['coral', strand([[x, y - 0.02, z], [x * 1.08, y + h * 0.5, z * 0.96], [x * (1.15 + roll() * 0.12), y + h, z * 0.85]], [0.017, 0.013, 0.006], 4, 3)], ['coral', strand([[x * 1.05, y + h * 0.4, z], [x * 1.05 + 0.03 * (i < 0 ? -1 : 1), y + h * 0.75, z * 0.95]], [0.01, 0.005], 3, 1)]); if (i % 2 === 0) crown.push(['perola', gem([0.018, 0.018, 0.018], [x * 1.04, y - 0.018, z + 0.01], 8, 6)]); }
  part('cabeca', [
    ['pele', skinOver(skull, [-0.2, 1.56, -0.18], [0.2, 1.98, 0.22], 0.045)], ['pele', strand([[0, 1.79, 0.145], [0, 1.745, 0.178], [0, 1.725, 0.15]], [0.01, 0.017, 0.012], 5, 4)],
    ['boca', gem([0.034, 0.013, 0.013], [0, 1.683, 0.128], 10, 5)], ['boca', gem([0.024, 0.014, 0.013], [0, 1.671, 0.127], 8, 5)], fin(1), fin(-1),
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.035, 0.026, 0.014], [s * 0.053, 1.785, 0.132])], ['iris', gem([0.019, 0.021, 0.008], [s * 0.052, 1.783, 0.143], 9, 6)], ['pupila', gem([0.008, 0.015, 0.005], [s * 0.052, 1.783, 0.15], 7, 5)],
      ['mecha', gem([0.038, 0.015, 0.016], [s * 0.054, 1.805, 0.132], 9, 4)], ['cabelo', strand([[s * 0.02, 1.838, 0.142], [s * 0.065, 1.86, 0.128], [s * 0.112, 1.845, 0.09]], [0.006, 0.01, 0.003], 4, 5)],
      // Anchors for earrings.
      ['ferro', strand([[s * 0.128, 1.72, 0.03], [s * 0.128, 1.635, 0.035]], [0.006, 0.006], 4, 2)], ['ferro', strand([[s * 0.1, 1.66, 0.035], [s * 0.11, 1.634, 0.035], [s * 0.128, 1.625, 0.035], [s * 0.146, 1.634, 0.035], [s * 0.156, 1.66, 0.035]], [0.003, 0.008, 0.009, 0.008, 0.003], 4, 6)],
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.79, -0.01], [0.148, 0.17, 0.152])(x, y, z), z - 0.05 - (y - 1.83) * 0.9), [-0.23, 1.54, -0.23], [0.23, 2.02, 0.2], 0.055)], ...crown,
  ]);
  // --- Hair like a wave down her back, and the umbrella that holds it. ---
  const locks: Piece[] = [['cabelo', skinOver(ball([0, 1.86, -0.15], [0.1, 0.09, 0.085]), [-0.16, 1.72, -0.29], [0.16, 2.0, -0.02], 0.05)]];
  for (let i = -4; i <= 4; i++) { const s = i / 4, x = s * 0.13, k = 1 - Math.abs(s) * 0.25; locks.push([i % 2 ? 'mecha' : 'cabelo', strand([[x * 0.7, 1.82, -0.13], [x * 1.25, 1.62, -0.2], [x * 1.5 + Math.sin(i * 2) * 0.03, 1.38, -0.29], [x * 1.9 - Math.sin(i * 2) * 0.03, 1.14, -0.3 - Math.abs(Math.sin(i)) * 0.05], [x * 2.2, 0.92 + Math.abs(i) * 0.03, -0.42]], [0.05, 0.055 * k, 0.05 * k, 0.038 * k, 0.002], 6, 10)]); }
  part('trancas', [...locks,
    ['ferro', strand([[-0.26, 1.98, -0.16], [0.3, 1.8, -0.15]], [0.009, 0.009], 5, 2)], ['tecido', bare(new THREE.ConeGeometry(0.038, 0.27, 7)).rotateZ(1.26).translate(-0.17, 1.95, -0.158)], ['coral', bare(new THREE.TorusGeometry(0.03, 0.009, 5, 9, Math.PI).rotateZ(Math.PI + 0.3)).translate(0.325, 1.785, -0.15)],
  ]);

  const upper = (): Piece[] => [['pele', skinOver(melt(0.03, ball([0.2, 1.41, 0], [0.07, 0.07, 0.066]), limb([0.21, 1.41, 0], [0.3, 1.16, 0], 0.05, 0.04)), [0.06, 1.04, -0.13], [0.42, 1.54, 0.13], 0.052)], ['espuma', bare(new THREE.TorusGeometry(0.056, 0.02, 5, 12).rotateX(Math.PI / 2).rotateZ(0.5)).translate(0.225, 1.375, 0)]];
  const lower = (): Piece[] => [
    ['pele', skinOver(melt(0.02, limb([0.302, 1.15, 0], [0.352, 0.89, 0.03], 0.041, 0.03), ball([0.362, 0.825, 0.035], [0.033, 0.055, 0.025])), [0.18, 0.7, -0.1], [0.46, 1.24, 0.14], 0.042)], ...[0.96, 0.925].map((y, i): Piece => ['perola', bare(new THREE.TorusGeometry(0.038, 0.012, 5, 12).rotateX(Math.PI / 2)).translate(0.338 + i * 0.007, y, 0.022)]),
    ['mecha', sheet((u, w) => [0.325 + u * 0.03 + w * 0.055 * Math.sin(u * Math.PI), 1.08 - u * 0.16, -0.012 - w * 0.075 * Math.sin(u * Math.PI)], 5, 1, 0.01)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.363, 0.8, 0.035 + i * 0.019], [0.368, 0.735, 0.042 + i * 0.024]], [0.014, 0.007], 4, 2)]), ['pele', strand([[0.345, 0.84, 0.06], [0.335, 0.79, 0.085]], [0.013, 0.008], 4, 2)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['mar', strand([[0.1, 0.94, 0], [0.11, 0.5, 0.01]], [0.08, 0.055], 6, 3)]];
  const shin = (): Piece[] => [['pele', strand([[0.11, 0.52, 0.01], [0.11, 0.1, 0]], [0.05, 0.036], 6, 3)], ['perola', skinOver(floorAt(0, melt(0.02, ball([0.112, 0.045, 0.06], [0.055, 0.05, 0.12]), ball([0.11, 0.08, -0.01], [0.05, 0.055, 0.05]))), [-0.02, -0.09, -0.16], [0.25, 0.22, 0.28], 0.05)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));

  // --- Her own net, round and round her. ---
  const wrap = (a: number, w: number): Point => { const y = 1.5 - w * 0.95, r = 0.33 + w * 0.13 + Math.sin(a * 3 + w * 9) * 0.02; return [Math.sin(a) * r, y + Math.sin(a * 2) * 0.03, Math.cos(a) * r * 0.86]; }, tangle: Piece[] = [];
  for (let i = 0; i < 7; i++) for (const way of [1, -1]) tangle.push(['corda', strand(Array.from({ length: 8 }, (_, k) => wrap((i / 7) * Math.PI * 2 + way * k * 0.24, k / 7)), [0.015, 0.015], 3, 7, false)]);
  for (const w of [0, 0.5, 1]) tangle.push(['corda', strand(Array.from({ length: 17 }, (_, k) => wrap((k / 16) * Math.PI * 2, w)), [0.021, 0.021], 4, 15, false)]);
  for (let i = 0; i < 7; i++) tangle.push(['boia', gem([0.04, 0.04, 0.04], wrap(i * 0.9 + 0.3, 1), 7, 5)]);
  part('teia', tangle);
  return model;
}

/** The net she casts, in real metres around its middle: `wide` by `tall`, with a round hole of `gap` metres at (x, y). The rope, and apart from it the frayed edge of the hole. */
export function buildNet(wide: number, tall: number, x: number, y: number, gap: number) {
  const w = wide / 2, h = tall / 2, mesh = 1.55, ropes: THREE.BufferGeometry[] = [], roll = dice(5);
  // It bellies out towards whoever is in front, and trails at the edges.
  const at = (u: number, v: number): Point => [u, v, -2.4 * ((u / w) ** 2 + (v / h) ** 2)];
  const inside = (u: number, v: number) => Math.hypot(u - x, v - y) < gap + 0.15;
  for (let c = -w - h; c <= w + h; c += mesh) for (const way of [1, -1]) {
    let line: Point[] = [];
    const cut = () => { if (line.length > 1) ropes.push(strand(line, [0.055, 0.055], 3, line.length - 1, false)); line = []; };
    for (let v = -h; v <= h + 0.01; v += mesh / 2) { const u = (c + v) * way; if (Math.abs(u) > w || inside(u, v)) cut(); else line.push(at(u, v)); }
    cut();
  }
  const edge = (points: [number, number][]) => ropes.push(strand(points.map(([u, v]) => at(u, v)), [0.13, 0.13], 5, points.length * 2, false));
  const along = Array.from({ length: 13 }, (_, i) => i / 6 - 1);
  edge(along.map((t) => [t * w, h])); edge(along.map((t) => [t * w, -h])); edge(along.map((t) => [w, t * h])); edge(along.map((t) => [-w, t * h]));
  const floats = along.map((t) => bare(new THREE.SphereGeometry(0.42, 8, 6)).translate(...at(t * w, h)));
  // The torn edge: a loop that wavers, with loose ends that point inwards.
  const rim = [strand(Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * Math.PI * 2, r = gap + 0.2 + (i % 28 ? Math.sin(a * 5) * 0.16 : 0); return at(x + Math.cos(a) * r, y + Math.sin(a) * r); }), [0.15, 0.15], 6, 56, false)];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + roll() * 0.2, r = gap + 0.2, s = gap - 0.35 - roll() * 0.45, [u, v, z] = at(x + Math.cos(a) * r, y + Math.sin(a) * r); rim.push(strand([[u, v, z], [x + Math.cos(a + 0.12) * s, y + Math.sin(a + 0.12) * s, z + 0.5]], [0.1, 0.01], 4, 3, false)); }
  return { rope: mergeGeometries(ropes)!, floats: mergeGeometries(floats)!, rim: mergeGeometries(rim)! };
}
