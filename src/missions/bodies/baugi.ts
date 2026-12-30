// Baugi, made in code like thrym.ts until his sculpted model is ready: a giant in overalls who drills mountains for other people, with the drill where a hat should be.
// `broca` is the drill with its helmet: the game turns it, lifts it and leaves it on the ground. Underneath there is one curl of hair.
import * as THREE from 'three';
import { assemble, ball, bare, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xb87a5c, 0.75, 0], bigode: [0x2a2430, 0.9, 0], camisa: [0xe2873a, 0.9, 0], jeans: [0x2f6480, 0.9, 0], luva: [0xd8b06a, 0.85, 0], bota: [0x4a3022, 0.7, 0], capacete: [0xf2b90f, 0.35, 0.1],
  aco: [0xaeb8c2, 0.28, 0.9], escuro: [0x39424d, 0.4, 0.8], ouro: [0xf0bd4a, 0.3, 0.8], olho: [0xfffdf4, 0.2, 0], pupila: [0x17120f, 0.1, 0], boca: [0x6a2c28, 0.6, 0], luz: [0xfff0b0, 0.2, 0, 1.2], papel: [0xf6e7b8, 0.9, 0], galo: [0xd9615a, 0.6, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.66, 0], tronco: [0, 0.76, 0], cabeca: [0, 1.38, 0.08], broca: [0, 1.7, 0.08],
  'braco-e': [0.5, 1.24, 0], 'antebraco-e': [0.72, 0.88, 0.02], 'coxa-e': [0.21, 0.62, 0], 'canela-e': [0.23, 0.34, 0.01],
};

export function buildBaugi() {
  const { model, part, other } = assemble('Baugi', LOOKS, JOINTS);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const tube = (top: number, low: number, tall: number, at: Point, sides = 20) => bare(new THREE.CylinderGeometry(top, low, tall, sides)).translate(...at);
  const ring = (r: number, thick: number, at: Point, turn = Math.PI / 2, sides = 5, steps = 18) => bare(new THREE.TorusGeometry(r, thick, sides, steps).rotateX(turn)).translate(...at);

  part('quadril', [
    ['jeans', skinOver(melt(0.08, ball([0, 0.72, 0], [0.4, 0.2, 0.34]), ball([0.21, 0.6, 0], [0.19, 0.15, 0.21]), ball([-0.21, 0.6, 0], [0.19, 0.15, 0.21])), [-0.56, 0.36, -0.46], [0.56, 1.02, 0.46], 0.095)],
    ['luva', bare(new THREE.CylinderGeometry(0.425, 0.42, 0.075, 26, 1, true)).scale(1, 1, 0.86).translate(0, 0.8, 0)],
    ['escuro', facets(new THREE.BoxGeometry(0.1, 0.05, 0.3)).rotateX(1.35).translate(0.43, 0.66, 0.04)], ['aco', facets(new THREE.BoxGeometry(0.06, 0.1, 0.16)).translate(0.44, 0.53, 0.06)], // a hammer on the belt
  ]);
  part('tronco', [
    ['camisa', skinOver(melt(0.13, ball([0, 0.98, 0.04], [0.45, 0.33, 0.4]), ball([0, 1.22, -0.02], [0.5, 0.23, 0.3])), [-0.64, 0.58, -0.5], [0.64, 1.56, 0.56], 0.1)],
    ['jeans', sheet((u, w) => { const a = (u - 0.5) * 1.7, r = 1 + Math.sin(w * Math.PI * 0.8) * 0.12; return [Math.sin(a) * 0.4 * r * (0.72 + w * 0.36), 1.3 - w * 0.54, 0.05 + Math.cos(a * 0.9) * (0.27 + Math.sin(Math.min(1, w * 1.3) * Math.PI / 2) * 0.14)]; }, 10, 7, 0.03)],
    ['luva', sheet((u, w) => [(u - 0.5) * 0.24, 1.14 - w * 0.17, 0.462 + w * 0.02 - ((u - 0.5) * 2) ** 2 * 0.02], 4, 2, 0.02)], ['papel', facets(new THREE.BoxGeometry(0.045, 0.2, 0.02)).rotateZ(0.12).translate(0.05, 1.19, 0.46)], ['papel', facets(new THREE.BoxGeometry(0.045, 0.16, 0.02)).rotateZ(-0.35).translate(-0.005, 1.2, 0.455)],
    ...[1, -1].flatMap((s): Piece[] => [['jeans', strand([[s * 0.21, 1.25, 0.33], [s * 0.27, 1.43, 0.17], [s * 0.26, 1.45, -0.05], [s * 0.16, 1.28, -0.3], [s * 0.08, 0.98, -0.39], [s * 0.12, 0.8, -0.37]], [0.05, 0.05, 0.05, 0.05, 0.05, 0.05], 5, 13)], ['ouro', gem([0.05, 0.05, 0.025], [s * 0.2, 1.25, 0.375], 10, 6)]]),
  ]);

  // --- The head: a jaw like a drawer, a nose like a potato and a moustache that hides the rest. ---
  part('cabeca', [
    ['pele', skinOver(melt(0.06, ball([0, 1.6, 0.06], [0.235, 0.24, 0.23]), ball([0, 1.46, 0.12], [0.25, 0.15, 0.21])), [-0.36, 1.24, -0.26], [0.36, 1.92, 0.42], 0.075)],
    ['pele', skinOver(ball([0, 1.565, 0.34], [0.085, 0.075, 0.09]), [-0.13, 1.46, 0.22], [0.13, 1.67, 0.46], 0.05)], ['boca', gem([0.1, 0.035, 0.03], [0, 1.4, 0.31])],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.052, 0.05, 0.03], [s * 0.1, 1.645, 0.262])], ['pupila', gem([0.022, 0.024, 0.012], [s * 0.092, 1.64, 0.291], 8, 6)], ['pele', gem([0.045, 0.075, 0.04], [s * 0.245, 1.575, 0.05], 8, 6)],
      ['bigode', strand([[s * 0.03, 1.705, 0.285], [s * 0.1, 1.735, 0.285], [s * 0.185, 1.69, 0.225]], [0.022, 0.034, 0.012], 6, 7)],
      ['bigode', strand([[s * 0.005, 1.495, 0.37], [s * 0.12, 1.475, 0.375], [s * 0.24, 1.38, 0.31], [s * 0.3, 1.27, 0.26], [s * 0.35, 1.3, 0.25]], [0.03, 0.068, 0.058, 0.032, 0.008], 7, 12)],
    ]),
    ['bigode', strand([[0, 1.82, 0.1], [0.02, 1.93, 0.13], [0.08, 1.93, 0.16], [0.075, 1.87, 0.17]], [0.02, 0.016, 0.013, 0.005], 5, 9)], ['galo', gem([0.055, 0.045, 0.05], [-0.09, 1.815, 0.12], 9, 6)],
  ]);
  // --- The drill: a helmet, a lamp, a chuck and a screw that goes up to the point. ---
  const flight: Point[] = Array.from({ length: 29 }, (_, i) => { const t = i / 28, a = t * Math.PI * 6, r = 0.165 * (1 - t) + 0.012; return [Math.sin(a) * r, 2.06 + t * 0.5, 0.08 + Math.cos(a) * r]; });
  part('broca', [
    ['capacete', bare(new THREE.SphereGeometry(0.285, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2)).scale(1, 0.95, 1).translate(0, 1.72, 0.08)], ['capacete', bare(new THREE.CylinderGeometry(0.33, 0.34, 0.035, 24)).translate(0, 1.725, 0.1)],
    ['escuro', tube(0.07, 0.07, 0.05, [0, 1.84, 0.36], 14).applyMatrix4(new THREE.Matrix4())], ['luz', gem([0.055, 0.055, 0.03], [0, 1.84, 0.4], 12, 6)],
    ['escuro', tube(0.12, 0.17, 0.09, [0, 1.99, 0.08], 6)], ['escuro', tube(0.15, 0.15, 0.05, [0, 2.045, 0.08], 6)], ['aco', tube(0.008, 0.125, 0.52, [0, 2.32, 0.08], 12)], ['aco', strand(flight, Array.from({ length: 29 }, (_, i) => 0.036 * (1 - i / 30)), 5, 56)],
    ['ouro', ring(0.27, 0.02, [0, 1.76, 0.08])],
  ]);

  const upper = (): Piece[] => [['camisa', skinOver(melt(0.04, ball([0.53, 1.22, 0], [0.19, 0.18, 0.18]), limb([0.52, 1.2, 0], [0.71, 0.9, 0.02], 0.165, 0.13)), [0.24, 0.66, -0.3], [0.96, 1.52, 0.3], 0.09)]];
  const lower = (): Piece[] => [
    ['pele', skinOver(limb([0.71, 0.9, 0.02], [0.78, 0.66, 0.07], 0.125, 0.15), [0.46, 0.42, -0.2], [1.02, 1.12, 0.32], 0.09)], ['camisa', ring(0.135, 0.042, [0.715, 0.87, 0.025], Math.PI / 2 - 0.2)], ['luva', ring(0.155, 0.04, [0.785, 0.62, 0.075], Math.PI / 2 - 0.2)],
    ['luva', skinOver(melt(0.04, ball([0.8, 0.5, 0.1], [0.14, 0.15, 0.155]), limb([0.7, 0.53, 0.17], [0.68, 0.43, 0.23], 0.055, 0.045)), [0.54, 0.26, -0.14], [1.03, 0.75, 0.36], 0.075)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['jeans', skinOver(limb([0.21, 0.62, 0], [0.23, 0.34, 0.01], 0.175, 0.145), [-0.06, 0.1, -0.26], [0.48, 0.88, 0.26], 0.09)], ['luva', sheet((u, w) => { const a = (u - 0.5) * 1.3; return [0.225 + Math.sin(a) * 0.17, 0.5 - w * 0.14, Math.cos(a) * 0.172]; }, 4, 2, 0.015)]];
  const shin = (): Piece[] => [['bota', skinOver(floorAt(0, melt(0.05, limb([0.23, 0.34, 0.01], [0.23, 0.12, 0.01], 0.145, 0.14), ball([0.235, 0.09, 0.14], [0.15, 0.13, 0.22]))), [-0.02, -0.14, -0.28], [0.5, 0.6, 0.48], 0.08)], ['jeans', ring(0.152, 0.04, [0.23, 0.35, 0.01])], ['aco', bare(new THREE.SphereGeometry(0.13, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2)).scale(1.08, 0.95, 1).translate(0.235, 0.05, 0.25)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
