// Fenrir, the wolf, made in code like thrym.ts until his sculpted model is ready.
// 2 m tall at the ears and 3 m long, on four legs: `braco` and `antebraco` are the front ones. He has a jaw (`mandibula`), and three
// turns of the ribbon Gleipnir (`laco1` to `laco3`) that the game shows as he is bound.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, hoop, limb, melt, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pelo: [0x2b2d36, 0.9, 0], claro: [0x8b8f9c, 0.9, 0], focinho: [0x33343d, 0.75, 0], couro: [0x15151b, 0.35, 0], boca: [0x7a1f2b, 0.5, 0], dente: [0xf0e8d6, 0.35, 0],
  garra: [0x16161c, 0.3, 0.1], ferro: [0x55585f, 0.45, 0.9], olho: [0xffd23a, 0.3, 0, 6], fita: [0xff9df0, 0.3, 0, 2.5],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.1, -0.5], tronco: [0, 1.15, -0.25], cabeca: [0, 1.5, 0.72], mandibula: [0, 1.5, 0.88], cauda: [0, 1.22, -0.82],
  'braco-e': [0.22, 1.0, 0.42], 'antebraco-e': [0.25, 0.52, 0.38], 'coxa-e': [0.2, 1.02, -0.55], 'canela-e': [0.24, 0.56, -0.68], laco1: [0, 1.15, -0.25], laco2: [0, 1.15, -0.25], laco3: [0, 1.15, -0.25],
};

export function buildFenrir() {
  const { model, part, other } = assemble('Fenrir', LOOKS, JOINTS), roll = dice(3), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  /** Fur over a skin: long where `where` says so, always swept back and down. */
  const fur = (skin: THREE.BufferGeometry, every: number, thick: number, where: (p: THREE.Vector3) => number, back = v(0, -0.45, -1), stuff: Piece[0] = 'pelo'): Piece[] =>
    tufts(skin, every * 1.68, thick * 1.35, roll, (p, n) => { const long = where(p); return long ? { to: back.clone().addScaledVector(n, 0.55), long } : null; }).map((g) => [stuff, g]);

  const hips = skinOver(melt(0.1, ball([0, 1.08, -0.58], [0.25, 0.27, 0.32]), limb([0, 1.13, -0.4], [0, 1.15, -0.2], 0.23, 0.22)), [-0.4, 0.7, -1.05], [0.4, 1.5, 0.12], 0.095);
  part('quadril', [['pelo', hips], ...fur(hips, 2, 0.06, (p) => (p.z > -0.8 ? (p.y > 1.15 ? 0.24 : 0.16) : 0))]);

  const trunk = skinOver(melt(0.12, ball([0, 1.1, 0.34], [0.31, 0.38, 0.38]), ball([0, 1.16, -0.05], [0.25, 0.28, 0.4]), limb([0, 1.25, 0.45], [0, 1.47, 0.72], 0.26, 0.19)), [-0.5, 0.6, -0.55], [0.5, 1.85, 1.05], 0.105);
  part('tronco', [
    ['pelo', trunk],
    // A mane that stands up along the back, over shorter fur; the chest is pale.
    ...fur(trunk, 1.35, 0.075, (p) => (p.y > 1.3 && p.z < 0.75 ? 0.42 : p.z > 0.1 && p.z < 0.7 ? 0.3 : p.y > 0.95 ? 0.2 : 0)),
    ...fur(trunk, 2, 0.07, (p) => (p.z > 0.45 && p.y < 1.35 && Math.abs(p.x) < 0.24 ? 0.32 : 0), v(0, -1, 0.1), 'claro'),
    // What is left of the last chain that held him.
    ['ferro', bare(new THREE.TorusGeometry(0.37, 0.042, 5, 16).rotateX(-0.75).translate(0, 1.33, 0.56))],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Piece => { const a = (i / 8) * Math.PI * 2; return ['ferro', facets(new THREE.ConeGeometry(0.035, 0.12, 5).rotateZ(-Math.PI / 2).translate(0.43, 0, 0).rotateZ(a).rotateX(-0.75).translate(0, 1.33, 0.56))]; }),
    ...[0, 1, 2, 3].map((i): Piece => ['ferro', bare(new THREE.TorusGeometry(0.055, 0.02, 5, 8, i === 3 ? 4.4 : Math.PI * 2).scale(0.75, 1.25, 1).rotateY(i % 2 ? 1.4 : 0.1).translate(0.13 + i * 0.012, 1.09 - i * 0.105, 0.86 - i * 0.012))]),
  ]);
  for (const [i, z, r, y] of [[1, 0.14, 0.4, 1.12], [2, -0.12, 0.35, 1.15], [3, 0.4, 0.43, 1.12]] as const) part(`laco${i}`, [
    ['fita', bare(new THREE.TorusGeometry(r, 0.022, 4, 20).scale(1, 1.08, 2.4).rotateX(i === 2 ? 0.25 : -0.2).translate(0, y, z))],
    ...[1, -1].map((s): Piece => ['fita', strand([[0, y + r * 1.08, z], [s * 0.1, y + r * 1.08 + 0.13, z + 0.02], [s * 0.2, y + r * 1.08 + 0.05, z], [s * 0.06, y + r * 1.08, z]], [0.018, 0.03, 0.03, 0.014], 4, 8, false)]),
  ]);

  const skull = skinOver(melt(0.05, ball([0, 1.56, 0.84], [0.17, 0.16, 0.2]), limb([0, 1.57, 0.95], [0, 1.525, 1.27], 0.098, 0.062), limb([0.03, 1.64, 1.0], [0.12, 1.685, 0.88], 0.036, 0.03), limb([-0.03, 1.64, 1.0], [-0.12, 1.685, 0.88], 0.036, 0.03),
    ball([0.1, 1.51, 0.9], [0.08, 0.08, 0.1]), ball([-0.1, 1.51, 0.9], [0.08, 0.08, 0.1])), [-0.3, 1.32, 0.56], [0.3, 1.82, 1.42], 0.052);
  const ear = (s: number): Piece[] => [
    ['pelo', facets(new THREE.ConeGeometry(0.096, 0.27, 5).scale(1, 1, 0.55).rotateX(-0.15).rotateZ(-s * 0.28).translate(s * 0.135, 1.83, 0.74))], ['boca', facets(new THREE.ConeGeometry(0.056, 0.18, 4).scale(1, 1, 0.4).rotateX(-0.15).rotateZ(-s * 0.28).translate(s * 0.135, 1.81, 0.775))],
  ];
  const fangs = (y: number, down: number, list: [z: number, x: number, long: number][]): Piece[] => list.flatMap(([z, x, long]) => [1, -1].map((s): Piece => ['dente', strand([[s * x, y, z], [s * x * 1.05, y + down * long, z + 0.005]], [long * 0.2, 0], 4, 1, false)]));
  part('cabeca', [
    ['focinho', skull], ...ear(1), ...ear(-1),
    ['couro', bare(new THREE.SphereGeometry(0.042, 8, 6).scale(1.15, 0.85, 1).translate(0, 1.56, 1.325))],
    ...[1, -1].map((s): Piece => ['olho', facets(new THREE.OctahedronGeometry(0.03, 1).scale(1.2, 0.6, 0.8).rotateZ(s * 0.45).rotateY(s * 0.55).translate(s * 0.093, 1.622, 1.005))]),
    ...fangs(1.485, -1, [[1.28, 0.035, 0.13], [1.2, 0.06, 0.055], [1.13, 0.07, 0.06], [1.05, 0.078, 0.06]]),
    ...fur(skull, 2, 0.045, (p) => (p.z < 0.9 && p.y > 1.45 ? 0.2 : 0), v(0, 0.1, -1)), ...fur(skull, 2, 0.05, (p) => (p.z < 0.98 && p.y < 1.58 && Math.abs(p.x) > 0.09 ? 0.22 : 0), v(0, -0.7, -0.7), 'claro'),
  ]);
  part('mandibula', [
    ['focinho', skinOver(melt(0.03, limb([0.06, 1.45, 0.9], [0.015, 1.435, 1.23], 0.045, 0.034), limb([-0.06, 1.45, 0.9], [-0.015, 1.435, 1.23], 0.045, 0.034)), [-0.18, 1.34, 0.8], [0.18, 1.55, 1.34], 0.042)],
    ['boca', strand([[0, 1.485, 0.92], [0, 1.488, 1.1], [0, 1.465, 1.24]], [0.03, 0.04, 0.016], 6, 5)], ...fangs(1.455, 1, [[1.235, 0.028, 0.095], [1.15, 0.045, 0.05], [1.07, 0.055, 0.05]]),
    ...[-1, 0, 1].map((i): Piece => ['claro', strand([[i * 0.03, 1.42, 1.0], [i * 0.04, 1.35, 0.98], [i * 0.04, 1.28, 0.92]], [0.03, 0.035, 0], 4, 3, false)]),
  ]);

  const brush = strand([[0, 1.22, -0.8], [0, 1.24, -1.05], [0, 1.1, -1.35], [0, 0.95, -1.55]], [0.08, 0.15, 0.13, 0.03], 7, 6);
  part('cauda', [['pelo', brush], ...fur(brush, 1, 0.055, (p) => (p.z < -0.9 ? 0.26 : 0.16), v(0, -0.6, -1))]);

  /** Four toes with claws, in front of a leg that ends at (x, z). */
  const paw = (x: number, z: number): Piece[] => [-1.5, -0.5, 0.5, 1.5].flatMap((i): Piece[] => [['focinho', strand([[x + i * 0.03, 0.09, z + 0.03], [x + i * 0.048, 0.1, z + 0.12], [x + i * 0.052, 0.045, z + 0.19]], [0.035, 0.044, 0.036], 5, 3)], ['garra', strand([[x + i * 0.052, 0.05, z + 0.2], [x + i * 0.055, 0.045, z + 0.25], [x + i * 0.055, 0.012, z + 0.28]], [0.02, 0.015, 0], 4, 2, false)]]);
  const upperFront = (): Piece[] => { const g = skinOver(limb([0.22, 1.0, 0.42], [0.25, 0.54, 0.38], 0.17, 0.1), [0, 0.35, 0.16], [0.46, 1.25, 0.66], 0.085); return [['pelo', g], ...fur(g, 2, 0.05, (p) => (p.y > 0.55 ? 0.2 : 0), v(0, -1, -0.5))]; };
  const lowerFront = (): Piece[] => { const g = skinOver(floorAt(0.01, melt(0.04, limb([0.25, 0.53, 0.38], [0.25, 0.12, 0.42], 0.095, 0.065), ball([0.25, 0.07, 0.46], [0.09, 0.07, 0.11]))), [0.08, -0.06, 0.2], [0.42, 0.7, 0.66], 0.07); return [['focinho', g], ...paw(0.25, 0.44), ...fur(g, 3, 0.04, (p) => (p.y > 0.3 && p.z < 0.42 ? 0.17 : 0), v(0, -0.7, -1))]; };
  const upperHind = (): Piece[] => { const g = skinOver(melt(0.05, ball([0.19, 0.95, -0.55], [0.15, 0.25, 0.23]), limb([0.2, 0.85, -0.52], [0.24, 0.57, -0.66], 0.14, 0.09)), [-0.02, 0.4, -0.9], [0.44, 1.3, -0.2], 0.085); return [['pelo', g], ...fur(g, 2.5, 0.05, (p) => (p.y > 0.65 && p.x > 0.15 ? 0.2 : 0), v(0, -0.9, -0.6))]; };
  // The hock sticks out backwards, as in every animal that runs on its toes.
  const lowerHind = (): Piece[] => { const g = skinOver(floorAt(0.01, melt(0.04, limb([0.24, 0.57, -0.67], [0.245, 0.36, -0.82], 0.085, 0.06), limb([0.245, 0.36, -0.82], [0.25, 0.1, -0.7], 0.06, 0.055), ball([0.25, 0.07, -0.65], [0.085, 0.07, 0.11]))), [0.08, -0.06, -1.0], [0.42, 0.74, -0.42], 0.068); return [['focinho', g], ...paw(0.25, -0.67)]; };
  part('braco-e', upperFront());
  part('braco-d', other(upperFront()));
  part('antebraco-e', [...lowerFront(), ['ferro', hoop([0.252, 0.24, 0.41], 0.09, 0.024, 0, 1, 10)]]);
  part('antebraco-d', other(lowerFront()));
  part('coxa-e', upperHind());
  part('coxa-d', other(upperHind()));
  part('canela-e', lowerHind());
  part('canela-d', other(lowerHind()));
  return model;
}
