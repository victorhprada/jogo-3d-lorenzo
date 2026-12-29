// Jörmungandr, the World Serpent, made in code like thrym.ts until her sculpted model is ready.
// 2 m tall when she rises from her coil (`rolo`). In the duel the coil opens, as with the Boitatá: the game hides it and trails copies of `gomo`, a piece of body along Z.
// `recife` (corals), `navio` (an old ship caught in the scales) and `leque`, the end of the tail, hang from the coil at rest; in the duel they are copied along the body, so they too lie along Z, around their joint.
// `palpebra`: her eyelids, for when she falls asleep.
import * as THREE from 'three';
import { assemble, ball, bare, carve, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  escama: [0x14555c, 0.4, 0], ventre: [0xa9b98f, 0.55, 0], boca: [0x7a2440, 0.5, 0], dente: [0xf4ecd2, 0.3, 0], barbatana: [0x1f8f94, 0.45, 0], espinho: [0x0f3b45, 0.5, 0],
  coral: [0xa04be0, 0.7, 0], coralino: [0xff7a4a, 0.7, 0], madeira: [0x5a4030, 0.85, 0], vela: [0xcfc4a4, 0.9, 0],
  olho: [0xffc94a, 0.1, 0, 2.4], pupila: [0x0a0d10, 0.1, 0], lume: [0x62ffe6, 0.3, 0, 3],
} satisfies Record<string, Look>;
type Stuff = keyof typeof LOOKS;
type Piece = [stuff: Stuff, geometry: THREE.BufferGeometry];

/** How far apart the copies of `gomo` go, and how thick it is, in metres of the model. */
export const LINK = 0.34, GIRTH = 0.21;
/** From the joint of `leque` to the glowing end of the tail. */
export const TAIL = 1.05;

// The coil: a turn and three quarters on the ground. It ends at +X going to -Z, which is how `leque` lies.
const TURN = Math.PI * 3.5;
const turn = (t: number): Point => { const a = -Math.PI / 2 - t * TURN, r = 0.3 + 0.46 * Math.min(1, t * 1.2); return [Math.cos(a) * r, Math.max(GIRTH * (1 - t ** 3 * 0.35), 0.38 - t * 0.6), Math.sin(a) * r]; };
const BASE: Point = [0, 0.42, -0.27], HEAD: Point = [0, 1.74, 0.08];
const JOINTS: Record<string, Point> = { quadril: BASE, rolo: BASE, gomo: BASE, tronco: BASE, crista: BASE, cabeca: HEAD, palpebra: HEAD, mandibula: [0, 1.73, 0.16], leque: turn(1), recife: turn(2.5 / 3.5), navio: turn(1.5 / 3.5) };

export function buildJormungandr() {
  const { model, part } = assemble('Jormungandr', LOOKS, JOINTS);
  const line: Point[] = [[0, 0.3, -0.2], [0, 0.62, -0.32], [0, 1.02, -0.27], [0, 1.4, -0.08], [0, 1.64, 0], [0, 1.77, 0.12]], thick = [0.21, 0.21, 0.2, 0.18, 0.155, 0.13];
  const spine = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), c = new THREE.Vector3(), d = new THREE.Vector3();
  /** A point around the neck: t from its base to the head, angle from the throat, out from the skin. */
  const around = (t: number, angle: number, out: number): Point => {
    const k = Math.min(t * (thick.length - 1), thick.length - 1.001), i = Math.floor(k), r = THREE.MathUtils.lerp(thick[i], thick[i + 1], k - i) + out;
    spine.getPoint(t, c);
    spine.getTangent(t, d);
    return [c.x + Math.sin(angle) * r, c.y - d.z * Math.cos(angle) * r, c.z + d.y * Math.cos(angle) * r];
  };
  /** Overlapping plates: each one light at its edge and dark where it goes under the next. */
  const plates = (geometry: THREE.BufferGeometry, across: number, rows: number) => {
    const { count } = geometry.attributes.position, one = count / 2;
    return geometry.setAttribute('shade', new THREE.BufferAttribute(Float32Array.from({ length: count }, (_, i) => [1.1, 0.85, 0.42][Math.floor((i % one) / (across + 1)) % rows]), 1));
  };
  const plus = ([a, b, e]: Point, [x, y, z]: Point): Point => [a + x, b + y, e + z];
  /** A little tree of coral. */
  const coral = (at: Point, up: Point, tall: number, stuff: Stuff, lean = 1): Piece[] => {
    const y = new THREE.Vector3(...up).normalize(), x = new THREE.Vector3(y.z, 0, -y.x).lengthSq() < 0.01 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(y.z, 0, -y.x).normalize(), z = new THREE.Vector3().crossVectors(x, y);
    const go = (u: number, v: number, w: number): Point => [at[0] + (x.x * u + y.x * v + z.x * w) * tall, at[1] + (x.y * u + y.y * v + z.y * w) * tall, at[2] + (x.z * u + y.z * v + z.z * w) * tall], r = tall * 0.085;
    return [
      [stuff, strand([go(0, -0.12, 0), go(0.04 * lean, 0.45, 0), go(-0.06 * lean, 1, 0.05)], [r * 1.5, r * 1.1, r * 0.9], 5, 4)],
      [stuff, strand([go(0.02, 0.32, 0), go(0.3 * lean, 0.5, 0.04), go(0.36 * lean, 0.84, 0.08)], [r, r * 0.9, r * 0.8], 5, 3)],
      [stuff, strand([go(0.02, 0.5, 0), go(-0.26 * lean, 0.62, -0.1), go(-0.34 * lean, 0.9, -0.12)], [r * 0.9, r * 0.8, r * 0.75], 5, 3)],
    ];
  };
  /** A fin between spines: `root` and `tip` give both ends of the spine number v (0..1). */
  const fin = (root: (v: number) => Point, tip: (v: number) => Point, spines: number, dent = 0.24): Piece[] => {
    const cut = (v: number) => 1 - dent * Math.abs(Math.sin(v * (spines - 1) * Math.PI)), at = (u: number, v: number): Point => { const a = root(v), b = tip(v), k = u * cut(v); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
    return [['barbatana', sheet(at, 2, (spines - 1) * 2, 0.006)], ...Array.from({ length: spines }, (_, i): Piece => { const v = i / (spines - 1); return ['espinho', strand([at(0, v), at(0.5, v), at(1.12, v)], [0.017, 0.012, 0], 4, 2, false)]; })];
  };

  part('quadril', [['escama', skinOver(ball([0, 0.36, -0.24], [0.22, 0.2, 0.22]), [-0.3, 0.1, -0.54], [0.3, 0.62, 0.06], 0.06)]]);
  part('rolo', [['escama', strand(Array.from({ length: 21 }, (_, i) => turn(i / 20)), [0.2, GIRTH, GIRTH, GIRTH, 0.2, 0.185, 0.165, 0.135], 12, 56)]]);

  // --- The neck: broad plates on the throat and a sail down the back. ---
  part('tronco', [
    ['escama', strand(line, thick, 14, 24)],
    ['ventre', plates(sheet((u, v) => around(0.02 + v * 0.93, (u - 0.5) * 1.8, 0.004 + (1 - ((v * 14) % 1)) * 0.02 * Math.sin(u * Math.PI)), 5, 42, 0.012), 5, 3)],
    ...coral(around(0.36, 2.2, -0.01), [0.8, 0.5, -0.4], 0.2, 'coral'), ...coral(around(0.58, -2.0, -0.01), [-0.9, 0.5, -0.1], 0.16, 'coralino', -1),
  ]);
  const sail = (v: number) => 0.06 + v * 0.9;
  part('crista', fin((v) => around(sail(v), Math.PI, -0.02), (v) => plus(around(sail(v), Math.PI, 0.1 + 0.17 * Math.sin((0.15 + v * 0.8) * Math.PI)), [0, 0.09, 0]), 9));

  // --- The head: a long muzzle, heavy brows, ears of fin and a crown of coral. ---
  const skull = melt(0.1, ball([0, 1.86, 0.14], [0.18, 0.135, 0.2]), ball([0, 1.825, 0.42], [0.125, 0.085, 0.25]), ball([0, 1.835, 0.62], [0.1, 0.07, 0.09]),
    ...[1, -1].flatMap((s) => [limb([s * 0.08, 1.96, 0.38], [s * 0.15, 1.985, 0.12], 0.035, 0.045), ball([s * 0.14, 1.8, 0.1], [0.075, 0.085, 0.13]), ball([s * 0.055, 1.885, 0.65], [0.04, 0.032, 0.045])]));
  const cuts = [ball([0, 1.735, 0.42], [0.11, 0.055, 0.3]), ...[1, -1].flatMap((s) => [ball([s * 0.148, 1.905, 0.27], [0.05, 0.052, 0.07]), ball([s * 0.06, 1.895, 0.69], [0.014, 0.014, 0.018])])];
  const gem = (r: number, scale: Point, at: Point) => bare(new THREE.SphereGeometry(r, 11, 7).scale(...scale).translate(...at));
  part('cabeca', [
    ['escama', skinOver(cuts.reduce((from, out) => carve(0.015, from, out), skull), [-0.3, 1.62, -0.12], [0.3, 2.08, 0.78], 0.037)], ['boca', gem(0.1, [0.95, 0.3, 2.5], [0, 1.79, 0.42])],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem(0.058, [0.8, 1, 1.1], [s * 0.142, 1.905, 0.27])], ['pupila', gem(0.032, [0.5, 1.3, 0.55], [s * 0.176, 1.907, 0.295])],
      ...([[0.62, 0.078, 0.1], [0.52, 0.092, 0.06], [0.42, 0.1, 0.075], [0.33, 0.104, 0.05]] as const).map(([z, x, long]): Piece => ['dente', strand([[s * x, 1.785, z], [s * x * 1.02, 1.785 - long * 0.6, z + 0.01], [s * x * 0.96, 1.785 - long, z - 0.008]], [0.016, 0.011, 0], 4, 3, false)]),
      ...fin((v) => [s * 0.17, 1.96 - v * 0.24, 0.06 - v * 0.02], (v) => { const a = 0.75 - v * 1.5; return [s * (0.24 + 0.2 * Math.cos(a)), 1.86 + Math.sin(a) * 0.36, -0.17 - 0.1 * Math.cos(a)]; }, 5),
      ...coral([s * 0.1, 1.96, 0.07], [s * 0.5, 1, -0.45], 0.27, 'coral', s), ...coral([s * 0.045, 1.965, 0.2], [s * 0.2, 1, -0.3], 0.13, 'coralino', -s),
    ]),
  ]);
  part('palpebra', [1, -1].map((s): Piece => ['escama', gem(0.066, [0.86, 1, 1.1], [s * 0.144, 1.905, 0.272])]));
  const jaw = carve(0.02, melt(0.06, ball([0, 1.735, 0.42], [0.115, 0.055, 0.28]), ball([0, 1.735, 0.6], [0.085, 0.05, 0.09]), ...[1, -1].map((s) => limb([s * 0.105, 1.745, 0.14], [s * 0.05, 1.725, 0.6], 0.052, 0.036))), ball([0, 1.785, 0.42], [0.09, 0.05, 0.27]));
  part('mandibula', [
    ['escama', skinOver(jaw, [-0.24, 1.6, 0.04], [0.24, 1.86, 0.78], 0.042)], ['boca', gem(0.08, [1, 0.25, 3], [0, 1.735, 0.41])],
    ['boca', strand([[0, 1.75, 0.3], [0, 1.775, 0.48], [0, 1.765, 0.62]], [0.045, 0.045, 0.012], 6, 4)],
    ...[1, -1].flatMap((s): Piece[] => [
      ...([[0.6, 0.062], [0.47, 0.084], [0.37, 0.092]] as const).map(([z, x]): Piece => ['dente', strand([[s * x, 1.745, z], [s * x, 1.8, z + 0.008]], [0.013, 0], 4, 2, false)]),
      ['espinho', strand([[s * 0.05, 1.69, 0.6], [s * 0.09, 1.6, 0.62], [s * 0.08, 1.47, 0.56]], [0.014, 0.01, 0], 4, 5, false)], // barbels, like a catfish
    ]),
  ]);

  // --- The body: one piece along Z, its corals, the wreck and the end of the tail, all around their joints. ---
  const [, y, z] = BASE;
  part('gomo', [
    ['escama', bare(new THREE.CapsuleGeometry(GIRTH, LINK * 0.95, 3, 14).rotateX(Math.PI / 2).translate(0, y, z))],
    ['ventre', plates(sheet((u, v) => { const a = (u - 0.5) * 1.8, r = GIRTH + 0.004 + (1 - ((v * 2) % 1)) * 0.018 * Math.sin(u * Math.PI); return [Math.sin(a) * r, y - Math.cos(a) * r, z + (v - 0.5) * LINK * 1.1]; }, 5, 6, 0.012), 5, 3)],
    ...fin((v) => [0, y + GIRTH - 0.02, z + (0.5 - v) * LINK], (v) => [0, y + GIRTH + 0.1 + 0.03 * Math.sin(v * Math.PI), z + (0.35 - v) * LINK], 3),
  ]);
  const reef = JOINTS.recife, on = (angle: number, along: number, out: number): Point => [reef[0] + Math.sin(angle) * out, reef[1] + Math.cos(angle) * out, reef[2] + along];
  part('recife', ([[0.5, 0.08, 0.24, 'coral'], [-0.7, -0.02, 0.2, 'coralino'], [1.2, -0.1, 0.16, 'coralino'], [-0.15, -0.13, 0.17, 'coral'], [-1.3, 0.1, 0.14, 'coral']] as const).flatMap(([a, along, tall, stuff], i) => coral(on(a, along, 0.185), [Math.sin(a), Math.cos(a), 0.15], tall, stuff, i % 2 ? 1 : -1)));
  const [sx, sy, sz] = JOINTS.navio, deck = sy + 0.31;
  part('navio', [ // half sunk in the scales, leaning to one side
    ['madeira', sheet((u, v) => { const w = 0.115 * Math.sin((0.12 + v * 0.8) * Math.PI) ** 0.6, a = (u - 0.5) * Math.PI; return [sx + Math.sin(a) * w, deck + 0.05 * (2 * v - 1) ** 2 - Math.cos(a) * 0.13, sz + (0.5 - v) * 0.52]; }, 6, 7, 0.012)],
    ['madeira', sheet((u, v) => { const w = 0.108 * Math.sin((0.12 + v * 0.8) * Math.PI) ** 0.6; return [sx + (u * 2 - 1) * w, deck - 0.025 + 0.05 * (2 * v - 1) ** 2, sz + (0.5 - v) * 0.5]; }, 2, 7, 0.01)],
    ['madeira', strand([[sx, deck - 0.05, sz + 0.02], [sx + 0.05, deck + 0.42, sz]], [0.015, 0.009], 5, 2)], ['madeira', strand([[sx - 0.1, deck + 0.31, sz + 0.01], [sx + 0.18, deck + 0.27, sz + 0.01]], [0.008, 0.008], 4, 1)],
    ['vela', sheet((u, v) => [sx - 0.08 + u * 0.24 - v * 0.03, deck + 0.3 - u * 0.03 - v * (0.2 + 0.05 * Math.sin(u * 14)), sz + 0.015 + Math.sin(v * Math.PI) * 0.05], 6, 3, 0.004)],
  ]);
  const [ex, ey, ez] = JOINTS.leque, tail = (t: number): Point => [ex, ey + 0.3 * t * t, ez - t * 0.72];
  part('leque', [
    ['escama', strand([0, 0.35, 0.7, 1].map(tail), [0.137, 0.1, 0.06, 0.03], 10, 10)],
    ...fin((v) => plus(tail(0.93), [0, (v - 0.5) * 0.05, 0]), (v) => { const a = (v - 0.5) * 2.1; return [ex, ey + 0.3 + Math.sin(a) * 0.36, ez - 0.68 - Math.cos(a) * 0.34]; }, 7),
    ...fin((v) => plus(tail(0.93), [(v - 0.5) * 0.05, 0, 0]), (v) => { const a = (v - 0.5) * 2.1; return [ex + Math.sin(a) * 0.32, ey + 0.3, ez - 0.68 - Math.cos(a) * 0.3]; }, 5),
    ['lume', gem(0.062, [1, 1, 1.35], [ex, ey + 0.3, ez - TAIL + 0.02])], ['espinho', strand([tail(1), [ex, ey + 0.3, ez - TAIL + 0.05]], [0.026, 0.018], 5, 2)],
  ]);
  return model;
}
