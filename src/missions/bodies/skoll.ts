// Sköll, the wolf who chases the sun, made in code like fenrir.ts until his sculpted model is ready. Same joints as Fenrir, another animal: a runner,
// all legs and ribs, with ears for the wind, a mane that smoulders and, in his belly, the piece of the sun he bit off.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  brasa: [0xa8441c, 0.9, 0], carvao: [0x2a1814, 0.9, 0], creme: [0xf0c890, 0.9, 0], couro: [0x120c0c, 0.35, 0], boca: [0x8a2430, 0.5, 0], dente: [0xf6ead0, 0.35, 0], garra: [0x1a1212, 0.3, 0.1],
  olho: [0xffb01e, 0.3, 0, 2], sol: [0xff8a12, 0.4, 0, 3.2], fagulha: [0xff4a0a, 0.5, 0, 2],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.2, -0.52], tronco: [0, 1.25, -0.25], cabeca: [0, 1.58, 0.72], mandibula: [0, 1.57, 0.86], cauda: [0, 1.3, -0.74],
  'braco-e': [0.15, 1.08, 0.4], 'antebraco-e': [0.17, 0.58, 0.38], 'coxa-e': [0.15, 1.12, -0.56], 'canela-e': [0.18, 0.62, -0.68],
};

export function buildSkoll() {
  const { model, part, other } = assemble('Skoll', LOOKS, JOINTS), roll = dice(29), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const fur = (skin: THREE.BufferGeometry, every: number, thick: number, where: (p: THREE.Vector3) => number, back = v(0, -0.25, -1), stuff: Piece[0] = 'brasa'): Piece[] =>
    tufts(skin, every * 1.7, thick * 1.3, roll, (p, n) => { const long = where(p); return long ? { to: back.clone().addScaledVector(n, 0.45), long } : null; }).map((g) => [stuff, g]);

  const hips = skinOver(melt(0.1, ball([0, 1.19, -0.57], [0.18, 0.21, 0.27]), limb([0, 1.24, -0.4], [0, 1.27, -0.2], 0.155, 0.15)), [-0.34, 0.85, -0.98], [0.34, 1.55, 0.06], 0.075);
  part('quadril', [['brasa', hips], ...fur(hips, 2, 0.05, (p) => (p.z > -0.75 && p.y > 1.2 ? 0.17 : 0))]);

  // A deep chest, a belly tucked up like a greyhound's, and the light that swings in it.
  const trunk = skinOver(melt(0.1, ball([0, 1.2, 0.34], [0.215, 0.34, 0.32]), ball([0, 1.26, -0.05], [0.17, 0.2, 0.34]), limb([0, 1.36, 0.45], [0, 1.57, 0.72], 0.2, 0.135)), [-0.4, 0.75, -0.5], [0.4, 1.9, 0.98], 0.085);
  part('tronco', [
    ['brasa', trunk],
    ['sol', bare(new THREE.SphereGeometry(1, 14, 10)).scale(0.155, 0.13, 0.2).translate(0, 1.075, 0.0)],
    // Ribs seen against the light.
    ...[-0.12, -0.03, 0.06, 0.15].flatMap((z) => [1, -1].map((s): Piece => ['carvao', strand([[s * 0.17, 1.27, z - 0.03], [s * 0.176, 1.13, z], [s * 0.1, 0.985, z + 0.015]], [0.02, 0.022, 0.008], 5, 6)])),
    // The mane: coal at the root, embers at the tip.
    ...fur(trunk, 1.1, 0.07, (p) => (p.y > 1.36 && p.z < 0.78 ? 0.36 : 0), v(0, 0.35, -1), 'carvao'), ...fur(trunk, 1.7, 0.05, (p) => (p.y > 1.4 && p.z < 0.75 && Math.abs(p.x) < 0.13 ? 0.46 : 0), v(0, 0.6, -1), 'fagulha'),
    ...fur(trunk, 2.2, 0.055, (p) => (p.z > 0.1 && p.y > 1.05 && p.y < 1.4 && Math.abs(p.x) > 0.1 ? 0.17 : 0)), ...fur(trunk, 2, 0.06, (p) => (p.z > 0.45 && p.y < 1.45 && Math.abs(p.x) < 0.17 ? 0.24 : 0), v(0, -1, 0.05), 'creme'),
  ]);

  const skull = skinOver(melt(0.045, ball([0, 1.62, 0.82], [0.135, 0.13, 0.17]), limb([0, 1.62, 0.92], [0, 1.56, 1.33], 0.078, 0.046), limb([0.03, 1.69, 0.97], [0.1, 1.73, 0.86], 0.03, 0.024), limb([-0.03, 1.69, 0.97], [-0.1, 1.73, 0.86], 0.03, 0.024)), [-0.24, 1.42, 0.58], [0.24, 1.84, 1.44], 0.045);
  const ear = (s: number): Piece[] => [
    ['carvao', facets(new THREE.ConeGeometry(0.085, 0.42, 6).scale(1, 1, 0.45).rotateX(-0.3).rotateZ(-s * 0.35).translate(s * 0.14, 1.9, 0.72))], ['creme', facets(new THREE.ConeGeometry(0.052, 0.3, 5).scale(1, 1, 0.4).rotateX(-0.3).rotateZ(-s * 0.35).translate(s * 0.136, 1.875, 0.752))],
  ];
  const fangs = (y: number, down: number, list: [z: number, x: number, long: number][]): Piece[] => list.flatMap(([z, x, long]) => [1, -1].map((s): Piece => ['dente', strand([[s * x, y, z], [s * x * 1.05, y + down * long, z + 0.005]], [long * 0.2, 0], 4, 1, false)]));
  part('cabeca', [
    ['brasa', skull], ...ear(1), ...ear(-1), ['couro', bare(new THREE.SphereGeometry(0.036, 8, 6).scale(1.15, 0.85, 1).translate(0, 1.59, 1.37))],
    // Round eyes: he is more surprised than angry.
    ...[1, -1].flatMap((s): Piece[] => [['olho', bare(new THREE.SphereGeometry(0.034, 9, 7)).translate(s * 0.082, 1.665, 0.985)], ['couro', bare(new THREE.SphereGeometry(0.015, 7, 5)).translate(s * 0.096, 1.668, 1.012)], ['creme', strand([[s * 0.05, 1.725, 0.99], [s * 0.1, 1.735, 0.955], [s * 0.13, 1.715, 0.9]], [0.012, 0.018, 0.008], 5, 4)]]),
    ['carvao', strand([[0, 1.76, 0.78], [0, 1.715, 0.95], [0, 1.64, 1.18], [0, 1.61, 1.33]], [0.05, 0.036, 0.026, 0.02], 6, 8)],
    ...fangs(1.535, -1, [[1.33, 0.026, 0.1], [1.25, 0.045, 0.045], [1.17, 0.055, 0.05], [1.08, 0.062, 0.045]]),
    ...fur(skull, 2, 0.045, (p) => (p.z < 0.9 && p.y < 1.66 && Math.abs(p.x) > 0.07 ? 0.2 : 0), v(0, -0.6, -0.8), 'creme'),
  ]);
  part('mandibula', [
    ['creme', skinOver(melt(0.03, limb([0.045, 1.515, 0.88], [0.012, 1.485, 1.28], 0.036, 0.026), limb([-0.045, 1.515, 0.88], [-0.012, 1.485, 1.28], 0.036, 0.026)), [-0.14, 1.4, 0.78], [0.14, 1.6, 1.38], 0.037)],
    // The tongue hangs out on one side: he has been running for a very long time.
    ['boca', strand([[0, 1.54, 0.92], [0.01, 1.545, 1.12], [0.045, 1.51, 1.26], [0.075, 1.4, 1.27], [0.08, 1.31, 1.24]], [0.026, 0.036, 0.034, 0.034, 0.01], 6, 10)], ...fangs(1.51, 1, [[1.27, 0.022, 0.07], [1.17, 0.036, 0.04], [1.08, 0.045, 0.04]]),
  ]);

  const brush = strand([[0, 1.3, -0.72], [0, 1.34, -0.98], [0, 1.28, -1.3], [0, 1.18, -1.58]], [0.055, 0.12, 0.13, 0.02], 7, 8);
  part('cauda', [['brasa', brush], ...fur(brush, 1, 0.05, (p) => (p.z < -0.85 ? 0.24 : 0.12), v(0, -0.25, -1), 'carvao'), ...fur(brush, 2, 0.045, (p) => (p.z < -1.15 ? 0.34 : 0), v(0, 0.1, -1), 'fagulha')]);

  const paw = (x: number, z: number): Piece[] => [-1, 0, 1].flatMap((i): Piece[] => [['carvao', strand([[x + i * 0.034, 0.08, z + 0.02], [x + i * 0.046, 0.085, z + 0.1], [x + i * 0.05, 0.036, z + 0.165]], [0.032, 0.038, 0.03], 5, 3)], ['garra', strand([[x + i * 0.05, 0.042, z + 0.17], [x + i * 0.052, 0.036, z + 0.22], [x + i * 0.052, 0.008, z + 0.25]], [0.015, 0.012, 0], 4, 2, false)]]);
  const upperFront = (): Piece[] => { const g = skinOver(limb([0.14, 1.1, 0.41], [0.17, 0.58, 0.38], 0.115, 0.058), [-0.02, 0.44, 0.22], [0.32, 1.28, 0.58], 0.065); return [['brasa', g], ...fur(g, 2, 0.045, (p) => (p.y > 0.7 ? 0.14 : 0), v(0, -1, -0.4))]; };
  // Black stockings, up to over the knee.
  const lowerFront = (): Piece[] => [['carvao', skinOver(floorAt(0.01, melt(0.04, limb([0.17, 0.62, 0.38], [0.17, 0.12, 0.42], 0.058, 0.044), ball([0.17, 0.065, 0.46], [0.075, 0.06, 0.095]))), [0.03, -0.06, 0.24], [0.31, 0.74, 0.62], 0.056)], ...paw(0.17, 0.45)];
  const upperHind = (): Piece[] => { const g = skinOver(melt(0.05, ball([0.13, 1.06, -0.55], [0.115, 0.23, 0.19]), limb([0.15, 0.94, -0.52], [0.18, 0.62, -0.67], 0.1, 0.06)), [-0.04, 0.46, -0.84], [0.32, 1.36, -0.28], 0.068); return [['brasa', g], ...fur(g, 2.4, 0.045, (p) => (p.y > 0.78 && p.x > 0.12 ? 0.15 : 0), v(0, -0.9, -0.5))]; };
  const lowerHind = (): Piece[] => [['carvao', skinOver(floorAt(0.01, melt(0.035, limb([0.18, 0.65, -0.67], [0.185, 0.4, -0.84], 0.058, 0.042), limb([0.185, 0.4, -0.84], [0.19, 0.1, -0.72], 0.042, 0.04), ball([0.19, 0.065, -0.67], [0.072, 0.06, 0.095]))), [0.04, -0.06, -0.98], [0.34, 0.76, -0.48], 0.055)], ...paw(0.19, -0.68)];
  part('braco-e', upperFront()); part('braco-d', other(upperFront()));
  part('antebraco-e', lowerFront()); part('antebraco-d', other(lowerFront()));
  part('coxa-e', upperHind()); part('coxa-d', other(upperHind()));
  part('canela-e', lowerHind()); part('canela-d', other(lowerHind()));
  return model;
}
