// Thjazi, the eagle giant, made in code like thrym.ts until his sculpted model is ready.
// 2 m tall and 3.6 m from wing to wing. He hovers, like Vespeira. Each wing bends at the wrist: `asa` and, beyond it, `ponta`.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, feather, hoop, limb, melt, mirrored, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pena: [0x2f3350, 0.7, 0], clara: [0xaeb4cc, 0.75, 0], pele: [0x3f4360, 0.7, 0], pedra: [0x565d72, 0.85, 0], gelo: [0x9cc9f2, 0.18, 0.05],
  bico: [0xe39a2e, 0.35, 0.1], garra: [0x23202c, 0.3, 0.2], ouro: [0xe0a030, 0.3, 0.95], noz: [0xffc85a, 0.35, 0.4, 1], olho: [0xffb21a, 0.3, 0, 5],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.95, 0], tronco: [0, 1.05, 0], cabeca: [0, 1.62, 0.1], 'braco-e': [0.4, 1.5, 0.05], 'antebraco-e': [0.56, 1.12, 0.07],
  'coxa-e': [0.17, 0.92, 0], 'canela-e': [0.21, 0.5, 0], 'asa-e': [0.2, 1.56, -0.22], 'ponta-e': [0.98, 1.84, -0.3],
};

export function buildThjazi() {
  const { model, part, other } = assemble('Thjazi', LOOKS, JOINTS), roll = dice(11);
  /** Overlapping feathers over a surface, pointing down. */
  function plumage(skin: THREE.BufferGeometry, every: number, long: number, where: (p: THREE.Vector3) => boolean): Piece[] {
    const { position, normal } = skin.attributes, p = new THREE.Vector3(), n = new THREE.Vector3(), out: Piece[] = [];
    for (let i = 0; i < position.count; i += every) {
      p.fromBufferAttribute(position, i);
      n.fromBufferAttribute(normal, i);
      if (where(p)) out.push(['pena', feather([p.x, p.y + long * 0.25, p.z], [n.x * 0.32 + roll(-0.12, 0.12), -1, n.z * 0.32], long * roll(0.85, 1.2), long * 0.3, [n.x, 0.2, n.z], 0.3, 2)]);
    }
    return out;
  }
  const rock = (x: number, y: number, z: number, rx: number, ry: number, rz: number, turn: number, stuff: Piece[0] = 'pedra'): Piece => [stuff, facets(new THREE.IcosahedronGeometry(1, 0).rotateY(turn).rotateZ(turn * 2).scale(rx, ry, rz).translate(x, y, z))];
  /** Three curved talons, and one behind. */
  const talons = (x: number, y: number, z: number, size: number, forward: number): Piece[] => [[0.9, 1], [0, 1.15], [-0.9, 1], [Math.PI, 0.8]].flatMap(([a, k]): Piece[] => {
    const u = Math.sin(a) * size * k, v = Math.cos(a) * size * k, knuckle: Point = [x + u * 0.55, y - size * 0.25, z + v * 0.55 + forward], nail: Point = [x + u, y - size * 0.75, z + v + forward];
    return [['bico', strand([[x, y, z], knuckle, nail], [size * 0.2, size * 0.24, size * 0.17], 4, 2, false)], ['garra', strand([nail, [x + u * 1.3, y - size * 1.0, z + v * 1.3 + forward], [x + u * 1.25, y - size * 1.5, z + v * 1.2 + forward]], [size * 0.17, size * 0.13, 0], 4, 2, false)]];
  });

  const hips = skinOver(ball([0, 0.98, 0], [0.25, 0.2, 0.2]), [-0.35, 0.7, -0.3], [0.35, 1.25, 0.3], 0.09);
  part('quadril', [
    ['pele', hips], ...plumage(hips, 3, 0.3, (p) => p.y < 1.08),
    ['ouro', hoop([0, 1.08, 0], 0.25, 0.035, 0, 0.84)], rock(0, 1.07, 0.21, 0.09, 0.08, 0.05, 0.4, 'gelo'),
    // The tail: a fan of long feathers.
    ...[-3, -2, -1, 0, 1, 2, 3].map((i): Piece => ['pena', feather([i * 0.035, 0.98, -0.16], [i * 0.17, -1, -0.62], 0.78 - Math.abs(i) * 0.05, 0.085, [0, 0.5, -1])]),
  ]);

  const chest = skinOver(melt(0.12, ball([0, 1.42, 0.02], [0.38, 0.3, 0.27]), ball([0, 1.15, 0.01], [0.25, 0.24, 0.2]), ball([0.33, 1.5, 0], [0.16, 0.14, 0.15]), ball([-0.33, 1.5, 0], [0.16, 0.14, 0.15]), limb([0, 1.5, 0.04], [0, 1.68, 0.12], 0.17, 0.13)), [-0.6, 0.8, -0.4], [0.6, 1.9, 0.45], 0.075);
  const ruff: Piece[] = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 15; i++) { // a pale collar, wide over the shoulders
    const a = ((i + row / 2) / 15) * Math.PI * 2, u = Math.sin(a), v = Math.cos(a), r = 0.2 - row * 0.035;
    ruff.push(['clara', feather([u * r, 1.6 + row * 0.055, 0.08 + v * r * 0.9], [u * 0.75, -1, v * 0.75], 0.31 - row * 0.03, 0.075, [u, 0.7, v], 0.5, 2)]);
  }
  part('tronco', [
    ['pele', chest], ...plumage(chest, 4, 0.27, (p) => p.y < 1.5 && Math.abs(p.x) < 0.45), ...ruff,
    // Mountain stone and old ice have grown over his shoulders.
    ...[1, -1].flatMap((s): Piece[] => [rock(s * 0.36, 1.6, -0.02, 0.17, 0.11, 0.16, 0.5 * s), rock(s * 0.44, 1.52, 0.08, 0.12, 0.1, 0.1, 1.3 * s), rock(s * 0.3, 1.68, -0.1, 0.09, 0.13, 0.08, 0.9 * s, 'gelo')]),
  ]);

  const beak = (line: Point[], thick: number[], flat: number, y: number) => bare(strand(line, thick, 6, 6).translate(0, -y, 0).scale(flat, 1, 1).translate(0, y, 0));
  const skull = skinOver(melt(0.05, ball([0, 1.8, 0.17], [0.15, 0.155, 0.185]), limb([0, 1.66, 0.11], [0, 1.78, 0.16], 0.13), limb([0.03, 1.855, 0.31], [0.12, 1.895, 0.2], 0.035, 0.03), limb([-0.03, 1.855, 0.31], [-0.12, 1.895, 0.2], 0.035, 0.03)), [-0.25, 1.45, -0.1], [0.25, 2.05, 0.45], 0.042);
  part('cabeca', [
    ['clara', skull],
    ['bico', beak([[0, 1.81, 0.29], [0, 1.835, 0.42], [0, 1.8, 0.53], [0, 1.69, 0.565], [0, 1.62, 0.54]], [0.085, 0.078, 0.06, 0.03, 0], 0.8, 1.8)],
    ['bico', beak([[0, 1.73, 0.28], [0, 1.725, 0.4], [0, 1.735, 0.48]], [0.06, 0.045, 0], 0.9, 1.73)],
    ...[1, -1].map((s): Piece => ['olho', facets(new THREE.OctahedronGeometry(0.043, 1).scale(0.6, 0.62, 1).rotateX(0.35).rotateY(s * 0.5).translate(s * 0.105, 1.822, 0.288))]),
    // A heavy brow of stone, and the dark mask of a bird of prey.
    ...[1, -1].flatMap((s): Piece[] => [['pedra', strand([[s * 0.04, 1.838, 0.375], [s * 0.115, 1.872, 0.315], [s * 0.165, 1.93, 0.17]], [0.026, 0.038, 0], 5, 4)], ['pena', feather([s * 0.1, 1.79, 0.32], [s * 0.35, -0.42, -1], 0.24, 0.05, [s, 0.2, 0.3])]]),
    // A crest swept back, longest on top.
    ...Array.from({ length: 9 }, (_, i): Piece => { const a = i / 4 - 1; return ['pena', feather([a * 0.11, 1.93 - Math.abs(a) * 0.07, 0.17 - Math.abs(a) * 0.03], [a * 0.5, 0.62 - Math.abs(a) * 0.35, -1], 0.37 - Math.abs(a) * 0.1, 0.065, [a * 0.6, 1, 0.5])]; }),
  ]);

  const upper = (): Piece[] => { const g = skinOver(limb([0.4, 1.5, 0.05], [0.56, 1.12, 0.07], 0.115, 0.075), [0.2, 0.95, -0.12], [0.7, 1.7, 0.22], 0.068); return [['pele', g], ...plumage(g, 4, 0.24, (p) => p.y > 1.2)]; };
  const lower = (): Piece[] => {
    const g = skinOver(melt(0.03, limb([0.56, 1.12, 0.07], [0.6, 0.8, 0.16], 0.085, 0.06), ball([0.61, 0.75, 0.17], [0.07, 0.075, 0.07])), [0.42, 0.6, -0.06], [0.74, 1.26, 0.3], 0.055);
    return [['pele', g], ...plumage(g, 5, 0.24, (p) => p.y > 0.95), ['ouro', hoop([0.592, 0.86, 0.143], 0.075, 0.018, -0.25)], ...talons(0.615, 0.74, 0.18, 0.115, 0.03)];
  };
  part('braco-e', upper());
  part('braco-d', other(upper()));
  part('antebraco-e', lower());
  part('antebraco-d', other(lower()));

  const thigh = (): Piece[] => { const g = skinOver(limb([0.17, 0.9, 0], [0.21, 0.52, 0.01], 0.15, 0.085), [-0.02, 0.35, -0.2], [0.4, 1.1, 0.2], 0.07); return [['pele', g], ...plumage(g, 4, 0.3, (p) => p.y < 0.92)]; };
  const shin = (): Piece[] => [['bico', strand([[0.21, 0.52, 0], [0.215, 0.3, -0.03], [0.22, 0.24, 0.01]], [0.062, 0.05, 0.06], 7, 5)], ...[0.4, 0.28].map((y): Piece => ['bico', hoop([0.215, y, -0.012], 0.054, 0.013, 0, 1, 8)]), ...talons(0.22, 0.24, 0.02, 0.15, 0)];
  part('coxa-e', thigh());
  part('coxa-d', other(thigh()));
  part('canela-e', shin());
  // The nut that Iduna was turned into, tight in his claw.
  part('canela-d', [...other(shin()), ['noz', facets(new THREE.IcosahedronGeometry(0.075, 1).scale(1, 1.15, 1).translate(-0.22, 0.12, 0.04))], ['ouro', facets(new THREE.ConeGeometry(0.03, 0.06, 5).translate(-0.22, 0.21, 0.04))]]);

  // --- Wings: long flight feathers under two rows of short ones, along an arm of stone and hide. ---
  const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const shoulder: Point = [0.2, 1.56, -0.22], wrist: Point = [0.98, 1.84, -0.3], tip: Point = [1.4, 1.7, -0.33];
  function row(steps: number, stuff: Piece[0], from: Point, to: Point, count: number, ways: [Point, Point], long: [number, number], wide: number, z: number): Piece[] {
    return Array.from({ length: count }, (_, i): Piece => { const t = (i + 0.5) / count, p = mix(from, to, t); return [stuff, feather([p[0], p[1], p[2] + z], mix(...ways, t), long[0] + (long[1] - long[0]) * t + roll(-0.02, 0.02), wide, [0, 0, 1], 0.35, steps)]; });
  }
  const inner = (): Piece[] => [
    ['pele', strand([shoulder, [0.6, 1.76, -0.27], wrist], [0.1, 0.075, 0.07], 6, 6)],
    ...row(3, 'pena', shoulder, wrist, 8, [[-0.05, -1, 0], [0.3, -1, 0]], [0.72, 0.86], 0.085, -0.02), ...row(2, 'pena', shoulder, wrist, 8, [[0.05, -1, 0], [0.35, -1, 0]], [0.42, 0.48], 0.08, 0.025), ...row(2, 'clara', shoulder, wrist, 8, [[0.1, -1, 0], [0.4, -1, 0]], [0.25, 0.28], 0.083, 0.06),
    rock(0.97, 1.87, -0.27, 0.1, 0.09, 0.08, 0.7), rock(1.0, 1.95, -0.29, 0.05, 0.11, 0.05, 0.3, 'gelo'),
  ];
  const outer = (): Piece[] => [
    ['pele', strand([wrist, [1.2, 1.8, -0.32], tip], [0.065, 0.05, 0.02], 6, 5)],
    ...row(3, 'pena', wrist, tip, 8, [[0.3, -1, 0], [0.95, -0.75, 0]], [0.92, 0.62], 0.075, -0.02), ...row(2, 'pena', wrist, tip, 6, [[0.35, -1, 0], [0.95, -0.7, 0]], [0.5, 0.34], 0.072, 0.02), ...row(2, 'clara', wrist, tip, 5, [[0.4, -1, 0], [0.95, -0.6, 0]], [0.28, 0.22], 0.078, 0.05),
    ['garra', strand([[1.0, 1.86, -0.28], [1.07, 1.97, -0.24], [1.05, 2.06, -0.17]], [0.035, 0.028, 0], 5, 3)],
  ];
  part('asa-e', inner());
  part('asa-d', inner().map(([stuff, g]) => [stuff, mirrored(g)]));
  part('ponta-e', outer());
  part('ponta-d', outer().map(([stuff, g]) => [stuff, mirrored(g)]));
  return model;
}
