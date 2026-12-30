// Hrungnir, the giant of stone, made in code like thrym.ts until his sculpted model is ready.
// 2 m tall, with the joints of Ferrugem and Thrym, so that he shares their poses. Everything about him is square, a pile of blocks that learnt to walk.
// `escudo` is his shield, a stone door with its knocker, held in front of him; in the duel the game also lays a copy of it on the ground.
// Behind it, in a hollow of the chest, is his heart: a stone with three corners, as the myths say.
import * as THREE from 'three';
import { assemble, bare, crystal, dice, facets, hoop, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pedra: [0x6f6c68, 0.9, 0], escura: [0x4d463f, 0.95, 0], porta: [0x9aa7ae, 0.8, 0], runa: [0x3b4349, 0.9, 0], musgo: [0x56752a, 1, 0], flor: [0xf6e27a, 0.8, 0],
  bronze: [0xc08a3a, 0.35, 0.9], couro: [0x3a2a20, 0.85, 0], amolar: [0x5e7a86, 0.45, 0], olho: [0xffc04a, 0.3, 0, 4], coracao: [0xd8142e, 0.3, 0, 1.3],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.82, 0], tronco: [0, 0.95, 0], cabeca: [0, 1.74, 0.16], escudo: [0, 1.0, 0.78],
  'braco-e': [0.64, 1.52, 0.02], 'antebraco-e': [0.8, 1.04, 0.03], 'coxa-e': [0.25, 0.78, 0], 'canela-e': [0.3, 0.42, 0.04],
};
/** How thick the shield is, in metres of the model: he stands on it. */
export const SLAB = 0.13;

export function buildHrungnir() {
  const { model, part, other } = assemble('Hrungnir', LOOKS, JOINTS), roll = dice(23);
  /** A block hewn by hand: a box with worn edges and uneven faces. */
  const block = ([x, y, z]: Point, [w, h, d]: Point, turn = 0, tilt = 0, rough = 0.018, cuts = 3) => {
    const g = new THREE.BoxGeometry(2, 2, 2, cuts, cuts, cuts), { position } = g.attributes, p = new THREE.Vector3(), moved = new Map<string, Point>();
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i);
      const key = `${p.x.toFixed(2)} ${p.y.toFixed(2)} ${p.z.toFixed(2)}`;
      if (!moved.has(key)) {
        const worn = (Math.abs(p.x) ** 7 + Math.abs(p.y) ** 7 + Math.abs(p.z) ** 7) ** (-1 / 7), k = Math.min(1, worn + 0.02);
        moved.set(key, [p.x * k * w / 2 + roll(-rough, rough), p.y * k * h / 2 + roll(-rough, rough), p.z * k * d / 2 + roll(-rough, rough)]);
      }
      position.setXYZ(i, ...moved.get(key)!);
    }
    return facets(g.rotateZ(tilt).rotateY(turn).translate(x, y, z));
  };
  const stone = (...from: Parameters<typeof block>): Piece => ['pedra', block(...from)];
  const dark = (...from: Parameters<typeof block>): Piece => ['escura', block(...from)];
  /** Moss that hangs over an edge. */
  const moss = ([x, y, z]: Point, [w, d]: [number, number], locks: number): Piece[] => [
    ['musgo', block([x, y, z], [w, 0.07, d], 0, 0, 0.02, 2)],
    ...Array.from({ length: locks }, (_, i): Piece => { const a = (i / locks) * Math.PI * 2 + roll(-0.2, 0.2), u = x + Math.sin(a) * w * 0.46, v = z + Math.cos(a) * d * 0.46, long = roll(0.07, 0.17); return ['musgo', strand([[u, y + 0.02, v], [u + Math.sin(a) * 0.03, y - long * 0.4, v + Math.cos(a) * 0.03], [u + Math.sin(a) * 0.02, y - long, v + Math.cos(a) * 0.02]], [0.035, 0.03, 0], 4, 3)]; }),
  ];
  const flower = ([x, y, z]: Point): Piece[] => [
    ['musgo', strand([[x, y, z], [x + 0.01, y + 0.06, z], [x + 0.02, y + 0.11, z + 0.01]], [0.007, 0.006], 3, 2)],
    ...[0, 1, 2, 3, 4].map((k): Piece => ['flor', facets(new THREE.OctahedronGeometry(0.022).scale(1, 0.4, 0.6).translate(0.028, 0, 0).rotateY((k / 5) * Math.PI * 2).translate(x + 0.02, y + 0.12, z + 0.01))]),
  ];

  // --- Hips: two blocks, a belt with a buckle, and a kilt of slabs. ---
  part('quadril', [
    dark([0, 0.84, 0], [0.8, 0.26, 0.54]), ['couro', block([0, 0.96, 0], [0.94, 0.11, 0.68], 0, 0, 0.004, 1)], ['bronze', block([0, 0.96, 0.35], [0.24, 0.17, 0.06], 0, 0, 0.004, 2)],
    ...[-0.27, 0, 0.27].flatMap((x) => [stone([x, 0.78, 0.3], [0.24, 0.25, 0.09], 0, roll(-0.05, 0.05), 0.01, 2), stone([x, 0.78, -0.3], [0.24, 0.25, 0.09], 0, roll(-0.05, 0.05), 0.01, 2)]),
  ]);

  // --- Trunk: a wall. Blocks laid in courses around the hollow where the heart is. ---
  const wall: Piece[] = [dark([0, 1.36, -0.05], [0.94, 0.78, 0.46], 0, 0, 0.01)];
  const hollow = (x: number, y: number) => Math.abs(x) < 0.2 && y > 1.24 && y < 1.62;
  for (const [y, h, xs] of [[1.09, 0.2, [-0.33, 0, 0.33]], [1.3, 0.21, [-0.37, 0.37]], [1.52, 0.22, [-0.38, 0.38]], [1.73, 0.18, [-0.33, 0, 0.33]]] as const) for (const x of xs) {
    if (!hollow(x, y)) wall.push(stone([x, y, 0.17], [xs.length === 2 ? 0.36 : 0.34, h, 0.27 + roll(-0.02, 0.05)], 0, roll(-0.03, 0.03)));
  }
  wall.push(stone([0.24, 1.42, 0.27], [0.13, 0.24, 0.14], 0.2, 0.12), stone([-0.24, 1.42, 0.27], [0.13, 0.24, 0.14], -0.2, -0.12));
  for (const [y, h] of [[1.14, 0.28], [1.44, 0.3], [1.73, 0.26]]) for (const s of [1, -1]) wall.push(stone([s * 0.25, y, -0.27], [0.5, h, 0.26], 0, roll(-0.03, 0.03)));
  wall.push(stone([0, 1.86, -0.06], [0.9, 0.17, 0.6]), stone([0.1, 1.9, -0.26], [0.5, 0.2, 0.3], 0.2));
  part('tronco', [
    ...wall,
    // The heart: three corners, pointing to the shoulders and to the ground.
    ...[0.52, -0.52, Math.PI].flatMap((a) => crystal([0, 1.36, 0.3], [Math.sin(a) * 1.5, Math.cos(a), 0.1], 0.2, 0.085, a).map((g): Piece => ['coracao', g])),
    ['coracao', facets(new THREE.IcosahedronGeometry(0.12, 0).translate(0, 1.36, 0.31))],
    ...moss([0.22, 1.96, -0.1], [0.4, 0.42], 9), ...moss([-0.3, 1.94, -0.18], [0.24, 0.3], 6), ...flower([0.32, 1.98, 0.0]), ...flower([0.2, 1.98, 0.06]), ...flower([-0.32, 1.96, -0.12]),
  ]);

  // --- Head: a square one, low between the shoulders, with a jaw like a doorstep. ---
  part('cabeca', ([

    stone([0, 1.83, 0.24], [0.42, 0.36, 0.4]), stone([0, 1.685, 0.34], [0.46, 0.17, 0.34]), stone([0, 1.945, 0.42], [0.47, 0.105, 0.15], 0, 0, 0.01), stone([0, 1.82, 0.48], [0.115, 0.17, 0.14], 0, 0, 0.01, 2),
    dark([0, 1.765, 0.42], [0.34, 0.035, 0.14], 0, 0, 0.004, 1), dark([0.115, 1.865, 0.425], [0.13, 0.075, 0.08], 0, 0, 0.004, 1), dark([-0.115, 1.865, 0.425], [0.13, 0.075, 0.08], 0, 0, 0.004, 1),
    ...[1, -1].flatMap((s): Piece[] => [['olho', facets(new THREE.OctahedronGeometry(0.031, 1).scale(1.1, 0.8, 0.6).translate(s * 0.112, 1.858, 0.468))], stone([s * 0.235, 1.82, 0.22], [0.09, 0.15, 0.13], 0, 0, 0.012, 2), stone([s * 0.09, 1.742, 0.512], [0.07, 0.075, 0.05], 0, 0, 0.004, 1)]),
    ...moss([0.02, 2.03, 0.22], [0.44, 0.42], 13), ...flower([-0.1, 2.05, 0.24]),
    // A beard of moss under the jaw.
    ...[-2, -1, 0, 1, 2].map((i): Piece => ['musgo', strand([[i * 0.075, 1.63, 0.47], [i * 0.085, 1.57, 0.52], [i * 0.08, 1.52 + Math.abs(i) * 0.02, 0.52]], [0.04, 0.036, 0], 5, 4)]),
  ] as Piece[]).map(([stuff, g]): Piece => [stuff, g.translate(0, 0.14, 0.04)]));

  // --- The shield: a door of stone, with panels, runes on the frame and a knocker. ---
  const slab: Piece[] = [['porta', block([0, 0.95, 0.78], [1.08, 1.5, SLAB], 0, 0, 0.006, 4)]], z = 0.78 + SLAB / 2;
  for (const s of [1, -1]) {
    slab.push(['porta', block([s * 0.23, 1.3, z], [0.34, 0.48, 0.06], 0, 0, 0.005, 2)], ['porta', block([s * 0.23, 0.6, z], [0.34, 0.56, 0.06], 0, 0, 0.005, 2)], ['bronze', block([s * 0.49, 1.43, z], [0.16, 0.08, 0.05], 0, 0, 0.003, 1)], ['bronze', block([s * 0.49, 0.5, z], [0.16, 0.08, 0.05], 0, 0, 0.003, 1)]);
    // Strokes of runes, two to each letter.
    for (let i = 0; i < 5; i++) { const y = 0.68 + i * 0.155, x = s * 0.475; slab.push(['runa', block([x, y, z], [0.02, 0.11, 0.02], 0, 0, 0, 1)], ['runa', block([x + 0.02, y + roll(-0.02, 0.03), z], [0.02, 0.075, 0.02], 0, i % 2 ? 0.8 : -0.8, 0, 1)]); }
  }
  slab.push(['bronze', facets(new THREE.CylinderGeometry(0.085, 0.1, 0.05, 8).rotateX(Math.PI / 2).translate(0, 1.0, z + 0.02))], ['bronze', bare(hoop([0, 0, 0], 0.095, 0.02, Math.PI / 2).translate(0, 0.92, z + 0.055))], ['couro', strand([[0.32, 1.3, 0.72], [0.36, 1.15, 0.62], [0.32, 1.0, 0.72]], [0.03, 0.03], 5, 5)]);
  part('escudo', slab);

  // --- Arms and legs: a block for each bone. In the right hand, the whetstone he fights with. ---
  const upper = (): Piece[] => [stone([0.7, 1.6, 0], [0.42, 0.36, 0.44], 0.06, -0.12), dark([0.74, 1.38, 0.01], [0.23, 0.26, 0.24], 0, 0, 0.012, 2), stone([0.77, 1.22, 0.02], [0.3, 0.24, 0.3], 0.1, 0.05)];
  const lower = (): Piece[] => [dark([0.8, 1.05, 0.03], [0.21, 0.18, 0.21], 0, 0, 0.012, 2), stone([0.82, 0.84, 0.05], [0.35, 0.34, 0.36], -0.05, 0.03), stone([0.83, 0.55, 0.07], [0.37, 0.28, 0.38], 0.08), ['bronze', block([0.825, 0.7, 0.06], [0.4, 0.07, 0.41], 0, 0, 0.004, 1)],
    ...[0, 1, 2, 3].map((i) => stone([0.86, 0.36, -0.06 + i * 0.088], [0.24, 0.16, 0.08], 0, 0, 0.007, 2)), stone([0.68, 0.42, 0.2], [0.1, 0.2, 0.11], 0, 0.3, 0.007, 2)];
  part('braco-e', [...upper(), ...moss([0.72, 1.8, 0], [0.3, 0.32], 8)]);
  part('braco-d', other(upper()));
  part('antebraco-e', lower());
  part('antebraco-d', [...other(lower()), ['amolar', block([-0.83, 0.42, 0.42], [0.17, 0.2, 1.02], 0, 0, 0.008)], ['couro', block([-0.83, 0.42, 0.1], [0.19, 0.22, 0.24], 0, 0, 0.004, 1)]]);
  const thigh = (): Piece[] => [stone([0.27, 0.6, 0.01], [0.33, 0.36, 0.36], 0.05)];
  const shin = (): Piece[] => [stone([0.3, 0.29, 0.02], [0.34, 0.3, 0.36], -0.05), stone([0.31, 0.105, 0.1], [0.39, 0.19, 0.56], 0, 0, 0.008), ...[-0.11, 0.01, 0.13].map((x) => stone([0.31 + x, 0.085, 0.39], [0.11, 0.13, 0.11], 0, 0, 0.007, 2))];
  part('coxa-e', thigh());
  part('coxa-d', other(thigh()));
  part('canela-e', [...shin(), ...moss([0.32, 0.45, -0.02], [0.3, 0.3], 6)]);
  part('canela-d', other(shin()));
  return model;
}
