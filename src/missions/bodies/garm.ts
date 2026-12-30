// Garm, the dog at the door of the Hel, made in code until his sculpted model is ready. Four legs like Fenrir and Sköll, another animal altogether:
// a fat caramel mongrel with a barrel of a belly, ears that flop, the keys of the house round his neck and something very red all down his chest.
import * as THREE from 'three';
import { assemble, ball, bare, dice, floorAt, limb, melt, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  caramelo: [0xc8803a, 0.88, 0], creme: [0xf2dcb4, 0.9, 0], escuro: [0x6a3d1e, 0.9, 0], geleia: [0xc4122a, 0.18, 0, 0.35], couro: [0x17100e, 0.3, 0], boca: [0xf07f8c, 0.45, 0], dente: [0xfff6e2, 0.35, 0],
  olho: [0xfffaf0, 0.25, 0, 0.3], iris: [0x4a260e, 0.12, 0], coleira: [0x3a5fb0, 0.6, 0], chave: [0xe8b83e, 0.3, 0.85],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.02, -0.5], tronco: [0, 1.05, -0.22], cabeca: [0, 1.36, 0.58], mandibula: [0, 1.4, 0.76], cauda: [0, 1.24, -0.86], 'orelha-e': [0.2, 1.84, 0.66],
  'braco-e': [0.21, 0.86, 0.36], 'antebraco-e': [0.23, 0.46, 0.36], 'coxa-e': [0.2, 0.88, -0.56], 'canela-e': [0.23, 0.46, -0.62],
};

export function buildGarm() {
  const { model, part, other } = assemble('Garm', LOOKS, JOINTS), roll = dice(41), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const fur = (skin: THREE.BufferGeometry, every: number, thick: number, where: (p: THREE.Vector3) => number, back = v(0, -0.5, -1), stuff: Piece[0] = 'caramelo'): Piece[] =>
    tufts(skin, every * 1.7, thick * 1.3, roll, (p, n) => { const long = where(p); return long ? { to: back.clone().addScaledVector(n, 0.4), long } : null; }).map((g) => [stuff, g]);
  const orb = (r: Point, at: Point) => bare(new THREE.SphereGeometry(1, 10, 8)).scale(...r).translate(...at);

  const hips = skinOver(melt(0.12, ball([0, 1.04, -0.58], [0.31, 0.3, 0.32]), limb([0, 1.06, -0.4], [0, 1.05, -0.15], 0.3, 0.33)), [-0.5, 0.6, -1.04], [0.5, 1.5, 0.12], 0.085);
  part('quadril', [['caramelo', hips]]);

  // A barrel, and he is proud of it. The pale belly is what he shows to whoever plays with him.
  const trunk = skinOver(melt(0.14, ball([0, 1.03, 0.3], [0.33, 0.38, 0.34]), ball([0, 0.98, -0.05], [0.4, 0.4, 0.42]), limb([0, 1.2, 0.4], [0, 1.48, 0.62], 0.25, 0.2)), [-0.56, 0.44, -0.6], [0.56, 1.86, 0.98], 0.1);
  const jelly = skinOver(melt(0.05, ball([0, 1.05, 0.56], [0.2, 0.25, 0.1]), ball([0.1, 0.86, 0.54], [0.09, 0.16, 0.08]), ball([-0.12, 0.92, 0.53], [0.07, 0.2, 0.08]), ball([0.0, 0.76, 0.5], [0.06, 0.14, 0.07])), [-0.32, 0.55, 0.36], [0.32, 1.38, 0.72], 0.06);
  const collar = (a: number): Point => [Math.sin(a) * 0.245, 1.33 - Math.cos(a) * 0.1, 0.52 + Math.cos(a) * 0.235];
  const key = (x: number, lean: number, long: number): Piece[] => {
    const turn = (g: THREE.BufferGeometry) => bare(g).rotateZ(lean).translate(x, 1.13, 0.79);
    return [['chave', turn(new THREE.TorusGeometry(0.036, 0.012, 4, 9).translate(0, -0.05, 0))], ['chave', turn(new THREE.CylinderGeometry(0.011, 0.011, long, 5).translate(0, -0.08 - long / 2, 0))], ['chave', turn(new THREE.BoxGeometry(0.05, 0.04, 0.014).translate(0.024, -0.075 - long, 0))]];
  };
  part('tronco', [
    ['caramelo', trunk], ['creme', skinOver(ball([0, 0.84, 0.0], [0.3, 0.29, 0.44]), [-0.36, 0.5, -0.5], [0.36, 1.18, 0.5], 0.1)], ['geleia', jelly],
    ['geleia', orb([0.05, 0.045, 0.03], [0.24, 1.0, 0.56])], ['geleia', orb([0.035, 0.05, 0.025], [-0.25, 0.86, 0.5])],
    ['coleira', strand(Array.from({ length: 13 }, (_, i) => collar((i / 12) * Math.PI * 2)), Array(13).fill(0.036), 5, 24)], ['chave', bare(new THREE.TorusGeometry(0.06, 0.011, 4, 12)).translate(0, 1.16, 0.785)],
    ...key(-0.06, -0.45, 0.13), ...key(0, 0.02, 0.17), ...key(0.06, 0.45, 0.11),
    ...fur(trunk, 2, 0.06, (p) => (p.y > 1.28 && p.z < 0.45 ? 0.16 : 0), v(0, 0.1, -1), 'escuro'),
  ]);

  // A big square head, with the muzzle still sticky.
  const skull = skinOver(melt(0.06, ball([0, 1.7, 0.72], [0.235, 0.215, 0.23]), ball([0.12, 1.6, 0.82], [0.11, 0.12, 0.12]), ball([-0.12, 1.6, 0.82], [0.11, 0.12, 0.12])), [-0.34, 1.38, 0.4], [0.34, 1.98, 1.06], 0.066);
  const muzzle = skinOver(melt(0.05, limb([0, 1.6, 0.9], [0, 1.56, 1.17], 0.125, 0.1), ball([0.06, 1.525, 1.12], [0.075, 0.075, 0.1]), ball([-0.06, 1.525, 1.12], [0.075, 0.075, 0.1])), [-0.2, 1.4, 0.74], [0.2, 1.78, 1.32], 0.052);
  part('cabeca', [
    ['caramelo', skull], ['creme', muzzle], ['couro', orb([0.062, 0.046, 0.045], [0, 1.645, 1.265])],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', orb([0.062, 0.07, 0.04], [s * 0.115, 1.755, 0.915])], ['iris', orb([0.043, 0.05, 0.028], [s * 0.108, 1.75, 0.937])], ['olho', orb([0.013, 0.014, 0.01], [s * 0.095, 1.773, 0.962])],
      // Brows up in the middle: it was not him.
      ['escuro', strand([[s * 0.055, 1.875, 0.9], [s * 0.115, 1.868, 0.905], [s * 0.17, 1.82, 0.865]], [0.014, 0.024, 0.01], 5, 5)],
      ['dente', strand([[s * 0.06, 1.485, 1.17], [s * 0.062, 1.43, 1.175]], [0.017, 0], 4, 1, false)],
    ]),
    ['geleia', orb([0.075, 0.03, 0.03], [0.05, 1.49, 1.195])], ['geleia', orb([0.03, 0.026, 0.02], [-0.09, 1.55, 1.18])],
    ...fur(skull, 2.6, 0.045, (p) => (p.y > 1.84 ? 0.1 : 0), v(0, 0.4, -1)),
  ]);
  part('mandibula', [
    ['creme', skinOver(limb([0, 1.44, 0.84], [0, 1.41, 1.12], 0.085, 0.062), [-0.14, 1.3, 0.7], [0.14, 1.56, 1.22], 0.05)],
    ['boca', strand([[0, 1.47, 0.86], [0.01, 1.485, 1.06], [0.045, 1.46, 1.19], [0.075, 1.35, 1.2], [0.08, 1.24, 1.17]], [0.03, 0.045, 0.045, 0.048, 0.018], 6, 9)],
  ]);
  const ear = (): Piece[] => {
    const g = skinOver(melt(0.05, ball([0.235, 1.83, 0.66], [0.07, 0.05, 0.085]), ball([0.305, 1.68, 0.68], [0.042, 0.17, 0.115]), ball([0.32, 1.55, 0.7], [0.036, 0.1, 0.085])), [0.12, 1.4, 0.5], [0.42, 1.93, 0.86], 0.055);
    return [['escuro', g]];
  };
  part('orelha-e', ear()); part('orelha-d', other(ear()));

  const brush = strand([[0, 1.2, -0.84], [0, 1.4, -1.0], [0.02, 1.6, -0.98], [0.04, 1.68, -0.82], [0.05, 1.58, -0.72]], [0.07, 0.085, 0.09, 0.075, 0.015], 7, 11);
  part('cauda', [['caramelo', brush], ...fur(brush, 1.6, 0.045, (p) => (p.y > 1.42 ? 0.15 : 0), v(0, 0.3, 0.2), 'creme')]);

  const paw = (x: number, z: number): Piece[] => [['creme', skinOver(floorAt(0.01, melt(0.03, ball([x, 0.09, z], [0.115, 0.09, 0.13]), ball([x - 0.05, 0.065, z + 0.1], [0.045, 0.06, 0.06]), ball([x + 0.05, 0.065, z + 0.1], [0.045, 0.06, 0.06]))), [x - 0.18, -0.05, z - 0.18], [x + 0.18, 0.24, z + 0.2], 0.05)]];
  const upperFront = (): Piece[] => [['caramelo', skinOver(limb([0.21, 0.9, 0.36], [0.23, 0.44, 0.36], 0.15, 0.092), [-0.06, 0.22, 0.08], [0.5, 1.18, 0.64], 0.078)]];
  const lowerFront = (): Piece[] => [['caramelo', skinOver(limb([0.23, 0.48, 0.36], [0.23, 0.13, 0.37], 0.09, 0.08), [0.02, -0.03, 0.14], [0.44, 0.7, 0.58], 0.064)], ...paw(0.23, 0.42)];
  const upperHind = (): Piece[] => [['caramelo', skinOver(melt(0.05, ball([0.21, 0.86, -0.56], [0.16, 0.24, 0.22]), limb([0.21, 0.72, -0.56], [0.23, 0.46, -0.62], 0.13, 0.09)), [-0.08, 0.22, -0.92], [0.5, 1.24, -0.2], 0.078)]];
  const lowerHind = (): Piece[] => [['caramelo', skinOver(limb([0.23, 0.48, -0.62], [0.23, 0.13, -0.62], 0.088, 0.075), [0.02, -0.03, -0.84], [0.44, 0.7, -0.4], 0.064)], ...paw(0.23, -0.57)];
  part('braco-e', upperFront()); part('braco-d', other(upperFront()));
  part('antebraco-e', lowerFront()); part('antebraco-d', other(lowerFront()));
  part('coxa-e', upperHind()); part('coxa-d', other(upperHind()));
  part('canela-e', lowerHind()); part('canela-d', other(lowerHind()));
  return model;
}

/** The ball: as big as a car, for a dog as big as a house. Its skin and its seam, one metre in radius. */
export function buildToy() {
  const seam = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) + 0.32 * Math.cos(3 * a), Math.sin(a) - 0.32 * Math.sin(3 * a), 1.13 * Math.sin(2 * a)).normalize(); }), true);
  return { skin: new THREE.SphereGeometry(1, 28, 20), seam: new THREE.TubeGeometry(seam, 96, 0.045, 5, true) };
}
