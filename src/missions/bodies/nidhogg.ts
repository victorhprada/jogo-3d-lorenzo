// Nidhogg, the dragon who gnaws the root of Yggdrasil, made in code like thrym.ts until his sculpted model is ready.
// 2 m tall when he rises from his burrow (`rolo`), on the short digging paws of a mole. In the duel the game leaves the burrow on the ground and
// draws his body between it and the neck with copies of `gomo`, a piece along Z, behind `quadril`.
// He has gnawed wood all his life: two front teeth like those of a beaver, and crooked ones all around.
import * as THREE from 'three';
import { assemble, ball, bare, carve, crystal, dice, facets, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  casca: [0x46301f, 0.8, 0], ventre: [0xa8794c, 0.7, 0], raiz: [0x2c1a14, 0.9, 0], terra: [0x3b281b, 1, 0], folha: [0x7fae3a, 0.7, 0], seca: [0xc9781f, 0.8, 0],
  boca: [0x7a1f2b, 0.5, 0], dente: [0xf2dfb0, 0.35, 0], garra: [0xd9c8a0, 0.4, 0], olho: [0xffb02a, 0.15, 0, 2.6], pupila: [0x0d0806, 0.1, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const BASE: Point = [0, 0.42, -0.24], HEAD: Point = [0, 1.62, 0.06];
const JOINTS: Record<string, Point> = { quadril: BASE, rolo: BASE, gomo: BASE, tronco: BASE, cabeca: HEAD, mandibula: [0, 1.56, 0.16], 'braco-e': [0.2, 0.92, -0.06], 'antebraco-e': [0.36, 0.78, 0.08] };
/** How long the copies of `gomo` are, how thick, and where the burrow stands under the first of them, in metres of the model. */
export const LINK = 0.3, GIRTH = 0.23;

export function buildNidhogg() {
  const { model, part, other } = assemble('Nidhogg', LOOKS, JOINTS), roll = dice(11);
  const line: Point[] = [[0, 0.26, -0.18], [0, 0.6, -0.27], [0, 0.98, -0.22], [0, 1.32, -0.06], [0, 1.6, 0.04]], thick = [0.23, 0.235, 0.22, 0.19, 0.165];
  const spine = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), c = new THREE.Vector3(), d = new THREE.Vector3();
  /** A point around the neck: t from its base to the head, angle from the throat, out from the skin. */
  const around = (t: number, angle: number, out: number): Point => {
    const k = Math.min(t * (thick.length - 1), thick.length - 1.001), i = Math.floor(k), r = THREE.MathUtils.lerp(thick[i], thick[i + 1], k - i) + out;
    spine.getPoint(t, c);
    spine.getTangent(t, d);
    return [c.x + Math.sin(angle) * r, c.y - d.z * Math.cos(angle) * r, c.z + d.y * Math.cos(angle) * r];
  };
  /** A leaf on its stalk. */
  const leaf = (at: Point, along: Point, long: number, stuff: 'folha' | 'seca'): Piece => {
    const y = new THREE.Vector3(...along).normalize(), x = new THREE.Vector3().crossVectors(y, new THREE.Vector3(0.2, 0.1, 1)).normalize(), z = new THREE.Vector3().crossVectors(x, y), p = new THREE.Vector3();
    return [stuff, sheet((u, v) => { p.set(...at).addScaledVector(y, long * v).addScaledVector(x, (u * 2 - 1) * long * 0.3 * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.06))).addScaledVector(z, Math.abs(u * 2 - 1) * long * 0.12 - v * v * long * 0.15); return [p.x, p.y, p.z]; }, 2, 4, 0.004)];
  };

  part('quadril', [['casca', skinOver(ball([0, 0.4, -0.22], [0.24, 0.24, 0.24]), [-0.32, 0.1, -0.54], [0.32, 0.72, 0.1], 0.075)]]);

  // --- The burrow: earth thrown up around the hole, broken roots, and the tip of his tail coming out behind. ---
  const heap: Piece[] = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + roll(-0.1, 0.1), r = roll(0.5, 0.68), s = roll(0.15, 0.25), clod = facets(new THREE.IcosahedronGeometry(s, 1).scale(1.25, roll(0.75, 1.15), 1).rotateY(roll(0, 3)));
    clod.translate(Math.sin(a) * r, s * 0.55, -0.22 + Math.cos(a) * r);
    const { position } = clod.attributes;
    for (let k = 0; k < position.count; k++) position.setY(k, Math.max(position.getY(k), 0.01)); // it lies on the ground
    heap.push(['terra', clod]);
  }
  // Snapped ends sticking up at odd angles, and one long root that goes back into the ground.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + roll(-0.25, 0.25), x = Math.sin(a), z = Math.cos(a), up = roll(0.3, 0.56), bend = roll(-0.16, 0.16);
    heap.push(['raiz', strand([[x * 0.5, 0.05, -0.22 + z * 0.5], [x * 0.58 + bend * 0.4, up * 0.6, -0.22 + z * 0.58], [x * 0.62 + bend, up, -0.22 + z * 0.62 - bend]], [roll(0.045, 0.075), 0.04, 0.018], 5, 5)]);
  }
  heap.push(['raiz', strand([[-0.5, 0.07, 0.1], [-0.52, 0.34, 0.26], [-0.2, 0.36, 0.42], [0.2, 0.26, 0.44], [0.44, 0.05, 0.36]], [0.06, 0.065, 0.055, 0.05, 0.04], 6, 12)]);
  part('rolo', [
    ['terra', bare(new THREE.CylinderGeometry(0.5, 0.74, 0.2, 18, 1).translate(0, 0.1, -0.22))], ...heap,
    ['casca', strand([[0.34, 0.17, -0.72], [0.52, 0.36, -0.96], [0.8, 0.5, -0.9], [0.98, 0.44, -0.62], [0.92, 0.42, -0.38]], [0.15, 0.13, 0.095, 0.06, 0.02], 9, 16)],
    leaf([0.92, 0.42, -0.4], [-0.3, 0.5, 0.9], 0.2, 'seca'),
  ]);

  // --- The neck, like a thick root: a pale throat in plates, and thorns of broken roots along the back. ---
  part('tronco', [
    ['casca', strand(line, thick, 14, 24)],
    ['ventre', sheet((u, v) => around(0.03 + v * 0.92, (u - 0.5) * 1.8, 0.004 + (1 - ((v * 13) % 1)) * 0.02 * Math.sin(u * Math.PI)), 5, 39, 0.012)],
    ...[0.12, 0.28, 0.44, 0.6, 0.76, 0.9].flatMap((t, i) => [0, 1, -1].map((s): Piece => {
      const root = around(t + (s ? 0.05 : 0), Math.PI + s * 0.7, -0.03), tip = around(t + (s ? 0.05 : 0), Math.PI + s * 0.7, s ? 0.11 : 0.2 - i * 0.008);
      return ['raiz', strand([root, [(root[0] + tip[0]) / 2, (root[1] + tip[1]) / 2 + 0.01, (root[2] + tip[2]) / 2], [tip[0], tip[1] + 0.07, tip[2]]], [s ? 0.035 : 0.055, s ? 0.025 : 0.036, 0], 5, 4)];
    })),
    // Roots that have grown around him while he slept.
    ...[1, -1].map((s): Piece => ['raiz', strand(Array.from({ length: 9 }, (_, i) => around(0.05 + i * 0.1, s * (0.9 + i * 0.42), 0.008)), [0.03, 0.032, 0.026, 0.012], 5, 22)]),
    leaf(around(0.52, 2.2, 0.02), [0.8, 0.7, -0.2], 0.14, 'folha'), leaf(around(0.3, -2.0, 0.02), [-0.9, 0.5, -0.2], 0.15, 'seca'),
  ]);

  // --- The head: long and flat like that of a dragon, with the puffed cheeks of a gnawer. ---
  const skull = melt(0.09,
    ball([0, 1.72, 0.12], [0.215, 0.16, 0.22]), ball([0, 1.68, 0.42], [0.155, 0.1, 0.22]), ball([0, 1.7, 0.6], [0.125, 0.085, 0.09]),
    ...[1, -1].flatMap((s) => [ball([s * 0.17, 1.63, 0.24], [0.09, 0.085, 0.13]), limb([s * 0.04, 1.8, 0.36], [s * 0.19, 1.87, 0.2], 0.05, 0.04)]));
  const upper = [ball([0, 1.565, 0.44], [0.14, 0.055, 0.27]), ...[1, -1].flatMap((s) => [ball([s * 0.17, 1.785, 0.31], [0.055, 0.052, 0.055]), ball([s * 0.052, 1.745, 0.675], [0.02, 0.016, 0.02])])].reduce((from, out) => carve(0.015, from, out), skull);
  const gem = (r: number, scale: Point, at: Point) => bare(new THREE.SphereGeometry(r, 11, 7).scale(...scale).translate(...at));
  /** A flat front tooth, broader at its worn edge. */
  const chisel = (x: number, y: number, z: number, long: number, tilt: number, down: number): Piece => ['dente', facets(new THREE.CylinderGeometry(0.042, 0.052, long, 5, 1).scale(1, 1, 0.42).translate(0, -long / 2 * down, 0).rotateZ(tilt).rotateX(-0.12).translate(x, y, z))];
  const fang = (x: number, y: number, z: number, long: number, lean: number): Piece => ['dente', strand([[x, y, z], [x + lean * 0.4, y + long * 0.55, z + 0.008], [x + lean, y + long, z]], [0.021, 0.016, 0], 5, 3)];
  const antler = (s: number): Piece[] => [
    ['raiz', strand([[s * 0.11, 1.82, 0.08], [s * 0.2, 1.98, -0.03], [s * 0.31, 2.04, -0.16], [s * 0.36, 2.0, -0.34]], [0.05, 0.042, 0.03, 0], 6, 10)],
    ['raiz', strand([[s * 0.19, 1.96, -0.02], [s * 0.2, 2.07, 0.03], [s * 0.27, 2.12, 0.05]], [0.03, 0.02, 0], 5, 5)],
    ['raiz', strand([[s * 0.3, 2.03, -0.14], [s * 0.41, 2.08, -0.13], [s * 0.45, 2.05, -0.05]], [0.026, 0.018, 0], 5, 5)],
  ];
  part('cabeca', [
    ['casca', skinOver(upper, [-0.33, 1.44, -0.16], [0.33, 1.96, 0.76], 0.04)], ['boca', gem(0.115, [1, 0.3, 2], [0, 1.62, 0.42])],
    ...antler(1), ...antler(-1), leaf([0.27, 2.11, 0.05], [0.3, 0.8, 0.3], 0.15, 'folha'),
    chisel(0.05, 1.625, 0.615, 0.2, 0.09, 1), chisel(-0.052, 1.63, 0.61, 0.16, -0.14, 1),
    fang(0.122, 1.61, 0.52, -0.085, 0.03), fang(-0.12, 1.61, 0.53, -0.1, 0.012), fang(0.138, 1.6, 0.42, -0.06, -0.02), fang(-0.14, 1.6, 0.41, -0.075, -0.035),
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem(0.058, [0.8, 1, 1], [s * 0.165, 1.785, 0.312])], ['pupila', gem(0.03, [0.5, 1.4, 0.65], [s * 0.196, 1.782, 0.343])],
      // Heavy lids, for somebody who has been insulted for centuries.
      ['casca', bare(new THREE.SphereGeometry(0.068, 10, 4, 0, Math.PI * 2, 0, 1.15).rotateZ(s * 0.35).rotateX(0.3).translate(s * 0.163, 1.792, 0.31))],
      ['raiz', strand([[s * 0.1, 1.67, 0.64], [s * 0.26, 1.66, 0.68], [s * 0.38, 1.56, 0.62], [s * 0.44, 1.5, 0.66]], [0.018, 0.014, 0.01, 0], 4, 8)],
      ['raiz', strand([[s * 0.2, 1.66, 0.12], [s * 0.33, 1.68, 0.02], [s * 0.42, 1.76, -0.08]], [0.045, 0.028, 0], 5, 5)],
    ]),
  ]);
  const jaw = carve(0.02, melt(0.06, ball([0, 1.52, 0.38], [0.145, 0.065, 0.24]), limb([0.12, 1.55, 0.14], [0.06, 1.51, 0.52], 0.055, 0.04), limb([-0.12, 1.55, 0.14], [-0.06, 1.51, 0.52], 0.055, 0.04)), ball([0, 1.575, 0.4], [0.115, 0.055, 0.22]));
  part('mandibula', [
    ['casca', skinOver(jaw, [-0.26, 1.38, 0.0], [0.26, 1.66, 0.7], 0.044)], ['boca', gem(0.1, [1, 0.25, 2], [0, 1.52, 0.38])],
    chisel(0.036, 1.53, 0.56, 0.1, 0.12, -1), chisel(-0.04, 1.53, 0.565, 0.13, -0.05, -1), fang(0.108, 1.53, 0.46, 0.075, 0.02), fang(-0.11, 1.53, 0.45, 0.09, -0.025),
    ['boca', strand([[0, 1.55, 0.24], [0, 1.565, 0.42], [0.02, 1.55, 0.56]], [0.045, 0.05, 0.015], 6, 6)],
    // A beard of rootlets.
    ...[-1, 0, 1].map((i): Piece => ['raiz', strand([[i * 0.05, 1.47, 0.42 - Math.abs(i) * 0.05], [i * 0.07, 1.37, 0.4], [i * 0.06, 1.27, 0.45]], [0.024, 0.016, 0], 4, 5)]),
  ]);

  // --- The paws of a mole: short arms and hands as broad as shovels. ---
  const upperArm = (): Piece[] => [['casca', skinOver(limb([0.14, 0.94, -0.1], [0.36, 0.78, 0.08], 0.1, 0.075), [0, 0.6, -0.26], [0.5, 1.1, 0.24], 0.055)]];
  const hand = (): Piece[] => [
    ['casca', skinOver(melt(0.05, limb([0.36, 0.78, 0.08], [0.4, 0.7, 0.24], 0.072, 0.065), ball([0.41, 0.66, 0.33], [0.115, 0.055, 0.1])), [0.2, 0.52, -0.06], [0.6, 0.92, 0.52], 0.05)],
    ...[-1.5, -0.5, 0.5, 1.5].map((i): Piece => ['garra', strand([[0.41 + i * 0.055, 0.66, 0.4], [0.41 + i * 0.066, 0.665, 0.5], [0.41 + i * 0.07, 0.6, 0.58]], [0.03, 0.026, 0], 5, 4)]),
  ];
  part('braco-e', upperArm());
  part('braco-d', other(upperArm()));
  part('antebraco-e', hand());
  part('antebraco-d', other(hand()));

  // --- One piece of the body, along Z, with its thorn. ---
  const [, y, z] = BASE;
  part('gomo', [
    ['casca', bare(new THREE.CapsuleGeometry(GIRTH, LINK * 0.9, 3, 12).rotateX(Math.PI / 2).translate(0, y, z))],
    ['ventre', sheet((u, v) => { const a = (u - 0.5) * 1.7, r = GIRTH + 0.004 + (1 - ((v * 3) % 1)) * 0.016 * Math.sin(u * Math.PI); return [Math.sin(a) * r, y - Math.cos(a) * r, z + (v - 0.5) * LINK * 1.1]; }, 5, 6, 0.012)],
    ...crystal([0, y + GIRTH * 0.85, z], [0, 1, -0.7], 0.17, 0.045).map((g): Piece => ['raiz', g]),
  ]);
  return model;
}
