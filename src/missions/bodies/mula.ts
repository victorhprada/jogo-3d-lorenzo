// The Mula sem Cabeça, made in code like thrym.ts until her sculpted model is ready. A brown mule with a bonfire where her head should be, and an iron bridle around it that nobody has ever managed to take off.
// On four legs: `braco` and `antebraco` are the front ones. `fogo` is the fire; the game makes it small when she calms down. Her back is at BACK, in the 2 m of the model: the duel happens there.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pelo: [0x7a4a2c, 0.85, 0], claro: [0xc79a6b, 0.9, 0], crina: [0x2a1a14, 0.9, 0], casco: [0x1d1715, 0.35, 0.1], ferro: [0x6a6f78, 0.4, 0.9], brasa: [0xff4a0a, 0.6, 0, 0.9], fogo: [0xff3d00, 0.6, 0, 0.9], chama: [0xff9a08, 0.6, 0, 1],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

export const BACK: Point = [0, 1.36, -0.12];
const JOINTS: Record<string, Point> = {
  quadril: [0, 1.08, -0.5], tronco: [0, 1.12, -0.25], cabeca: [0, 1.3, 0.5], fogo: [0, 1.7, 0.78], cauda: [0, 1.25, -0.88],
  'braco-e': [0.19, 0.98, 0.36], 'antebraco-e': [0.2, 0.53, 0.36], 'coxa-e': [0.18, 1.0, -0.55], 'canela-e': [0.21, 0.56, -0.66],
};

export function buildMula() {
  const { model, part, other } = assemble('Mula', LOOKS, JOINTS), roll = dice(17), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const fur = (skin: THREE.BufferGeometry, every: number, thick: number, long: number, where: (p: THREE.Vector3) => boolean, way: THREE.Vector3, stuff: Piece[0]): Piece[] =>
    tufts(skin, every, thick, roll, (p, n) => (where(p) ? { to: way.clone().addScaledVector(n, 0.5), long } : null)).map((g) => [stuff, g]);
  const ring = (at: Point, r: number, thick: number, tilt: number, wide = 1): Piece => ['ferro', bare(new THREE.TorusGeometry(r, thick, 6, 20).scale(wide, 1, 1).rotateX(tilt)).translate(...at)];

  part('quadril', [['pelo', skinOver(melt(0.1, ball([0, 1.1, -0.6], [0.27, 0.26, 0.32]), limb([0, 1.1, -0.45], [0, 1.1, -0.2], 0.25, 0.25)), [-0.4, 0.72, -1.05], [0.4, 1.5, 0.12], 0.08)]]);
  const barrel = skinOver(melt(0.1, ball([0, 1.09, -0.1], [0.28, 0.27, 0.45]), ball([0, 1.1, 0.32], [0.26, 0.29, 0.28])), [-0.45, 0.7, -0.68], [0.45, 1.5, 0.74], 0.082);
  part('tronco', [['pelo', barrel], ['claro', skinOver(ball([0, 0.93, -0.05], [0.2, 0.14, 0.42]), [-0.3, 0.7, -0.6], [0.3, 1.15, 0.5], 0.08)],
    // The dark cross every donkey carries on the shoulders.
    ['crina', strand([[0, 1.36, -0.5], [0, 1.365, -0.1], [0, 1.385, 0.3]], [0.03, 0.035, 0.04], 5, 6)], ['crina', strand([[0.262, 1.12, 0.3], [0.17, 1.33, 0.3], [0, 1.385, 0.3], [-0.17, 1.33, 0.3], [-0.262, 1.12, 0.3]], [0.008, 0.028, 0.032, 0.028, 0.008], 5, 12)]]);

  // --- The neck, which ends in embers. The bridle floats around the fire, where a head would be. ---
  const neck = skinOver(melt(0.06, limb([0, 1.2, 0.36], [0, 1.6, 0.7], 0.22, 0.135)), [-0.32, 0.92, 0.08], [0.32, 1.86, 0.98], 0.07);
  const stump = bare(new THREE.CylinderGeometry(0.105, 0.14, 0.09, 12).rotateX(0.72).translate(0, 1.695, 0.79));
  part('cabeca', [
    ['pelo', neck], ...fur(neck, 0.95, 0.055, 0.19, (p) => Math.abs(p.x) < 0.075 && p.z < 0.62 && p.y > 1.38, v(0, 0.5, -0.6), 'crina'),
    ['brasa', stump], ...[0, 1, 2, 3, 4, 5, 6].map((i): Piece => { const a = i * 0.9; return ['crina', facets(new THREE.ConeGeometry(0.045, 0.13, 4).translate(0, 0.05, 0.118).rotateY(a).rotateX(0.72).translate(0, 1.67, 0.77))]; }),
    ring([0, 1.76, 0.92], 0.205, 0.022, 0.25), ring([0, 1.65, 1.2], 0.135, 0.026, 0.25),
    ...[1, -1].flatMap((s): Piece[] => [
      ['ferro', strand([[s * 0.2, 1.75, 0.92], [s * 0.185, 1.7, 1.06], [s * 0.135, 1.65, 1.2]], [0.02, 0.02, 0.02], 5, 5)], ['ferro', bare(new THREE.TorusGeometry(0.05, 0.014, 5, 12).rotateY(Math.PI / 2)).translate(s * 0.155, 1.58, 1.2)],
      ['crina', strand([[s * 0.155, 1.54, 1.2], [s * 0.26, 1.33, 0.88], [s * 0.25, 1.4, 0.45], [s * 0.1, 1.42, 0.18]], [0.013, 0.013, 0.013, 0.013], 4, 10)],
    ]), ['crina', strand([[0.1, 1.42, 0.18], [0, 1.44, 0.12], [-0.1, 1.42, 0.18]], [0.013, 0.013, 0.013], 4, 5)],
  ]);
  // Tongues of fire in the shape of the head she had: long muzzle, two big ears.
  const tongue = (a: Point, b: Point, c: Point, r: number, stuff: Piece[0] = 'fogo'): Piece => [stuff, strand([a, b, c], [r, r * 0.95, 0], 6, 6, false)];
  part('fogo', [
    ['fogo', skinOver(melt(0.06, ball([0, 1.8, 0.88], [0.15, 0.17, 0.17]), limb([0, 1.78, 0.95], [0, 1.66, 1.26], 0.11, 0.075)), [-0.24, 1.5, 0.64], [0.24, 2.06, 1.42], 0.062)],
    ...[1, -1].flatMap((s): Piece[] => [tongue([s * 0.08, 1.88, 0.84], [s * 0.15, 2.05, 0.8], [s * 0.19, 2.33, 0.7], 0.06), tongue([s * 0.08, 1.9, 0.87], [s * 0.14, 2.03, 0.84], [s * 0.165, 2.2, 0.77], 0.036, 'chama'), tongue([s * 0.12, 1.75, 0.82], [s * 0.2, 1.86, 0.66], [s * 0.24, 2.0, 0.5], 0.06), tongue([s * 0.05, 1.72, 1.24], [s * 0.09, 1.8, 1.31], [s * 0.1, 1.93, 1.33], 0.045, 'chama')]),
    tongue([0, 1.9, 0.82], [0, 2.05, 0.66], [0, 2.2, 0.46], 0.085), tongue([0, 1.92, 0.94], [0.02, 2.05, 0.92], [-0.02, 2.24, 0.84], 0.06, 'chama'), tongue([0, 1.82, 0.72], [0.02, 1.9, 0.54], [-0.02, 1.98, 0.34], 0.07, 'chama'), tongue([0, 1.82, 1.08], [0, 1.94, 1.08], [0, 2.06, 1.02], 0.05),
  ]);
  const tail = strand([[0, 1.25, -0.86], [0, 1.16, -1.03], [0, 0.95, -1.09]], [0.045, 0.04, 0.035], 6, 6);
  part('cauda', [['pelo', tail], ...[0, 1, 2, 3, 4, 5].map((i): Piece => { const a = i * 1.05, x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05; return [i % 3 ? 'crina' : 'brasa', strand([[x * 0.4, 0.97, -1.09 + z * 0.4], [x * 1.5, 0.78, -1.13 + z], [x, 0.52 + (i % 3) * 0.05, -1.1 + z]], [0.03, 0.045, 0], 5, 4, false)]; })]);

  const hoof = (x: number, z: number): Piece[] => [['casco', facets(new THREE.CylinderGeometry(0.066, 0.092, 0.11, 10).rotateX(-0.12).translate(x, 0.055, z))], ['claro', bare(new THREE.CylinderGeometry(0.058, 0.07, 0.06, 9)).translate(x, 0.13, z - 0.008)]];
  const upperFront = (): Piece[] => [['pelo', skinOver(limb([0.18, 1.0, 0.36], [0.2, 0.53, 0.36], 0.145, 0.075), [0, 0.38, 0.14], [0.38, 1.2, 0.58], 0.068)]];
  const lowerFront = (): Piece[] => [['pelo', skinOver(melt(0.03, ball([0.2, 0.52, 0.365], [0.078, 0.085, 0.082]), limb([0.2, 0.5, 0.36], [0.2, 0.13, 0.37], 0.06, 0.05)), [0.08, 0.02, 0.22], [0.33, 0.66, 0.52], 0.05)], ...hoof(0.2, 0.39)];
  const upperHind = (): Piece[] => [['pelo', skinOver(melt(0.05, ball([0.17, 0.96, -0.56], [0.14, 0.24, 0.22]), limb([0.18, 0.86, -0.52], [0.21, 0.57, -0.64], 0.13, 0.08)), [-0.02, 0.42, -0.88], [0.4, 1.28, -0.24], 0.07)]];
  const lowerHind = (): Piece[] => [['pelo', skinOver(floorAt(0.08, melt(0.03, limb([0.21, 0.57, -0.65], [0.21, 0.42, -0.76], 0.075, 0.056), limb([0.21, 0.42, -0.76], [0.21, 0.13, -0.7], 0.054, 0.048))), [0.08, 0.02, -0.9], [0.34, 0.72, -0.5], 0.05)], ...hoof(0.21, -0.68)];
  part('braco-e', upperFront()); part('braco-d', other(upperFront()));
  part('antebraco-e', lowerFront()); part('antebraco-d', other(lowerFront()));
  part('coxa-e', upperHind()); part('coxa-d', other(upperHind()));
  part('canela-e', lowerHind()); part('canela-d', other(lowerHind()));
  return model;
}
