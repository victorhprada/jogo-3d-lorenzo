// The Vaqueiro Misterioso, made in code like thrym.ts until his sculpted model is ready. All in leather, with a hat that hides his face, on a horse that looks old and is not.
// The horse is the body: `braco` and `antebraco` are its front legs, `coxa` and `canela` the hind ones. The rider hangs from its hips: `peao` (chest, head and hat), `pernas`, and a `mao` for each arm; the right one throws the rope.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pelo: [0xa9a49c, 0.85, 0], claro: [0xe2ddd2, 0.9, 0], crina: [0xf1ece0, 0.9, 0], casco: [0x2a2320, 0.35, 0.1], focinho: [0x6d625e, 0.7, 0], olho: [0x120a06, 0.1, 0],
  couro: [0x7a4526, 0.6, 0], sola: [0x4f2a14, 0.7, 0], costura: [0xf0d9a4, 0.8, 0], pele: [0x8a5638, 0.65, 0], bigode: [0x1c1310, 0.9, 0], metal: [0xe8c068, 0.25, 0.85], manta: [0xc2333a, 0.9, 0], corda: [0xdcc48c, 0.9, 0], brilho: [0xfff0b0, 0.3, 0, 1.4],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

/** The horse is drawn as big as the Mula, and made smaller for the rider to fit. */
const K = 0.86, SEAT: Point = [0, 1.2, -0.1];
const own = (at: Point): Point => [at[0] * K, at[1] * K, at[2] * K];
const JOINTS: Record<string, Point> = {
  quadril: own([0, 1.08, -0.5]), tronco: own([0, 1.12, -0.25]), cabeca: own([0, 1.3, 0.5]), cauda: own([0, 1.25, -0.88]),
  'braco-e': own([0.19, 0.98, 0.36]), 'antebraco-e': own([0.2, 0.53, 0.36]), 'coxa-e': own([0.18, 1.0, -0.55]), 'canela-e': own([0.21, 0.56, -0.66]),
  peao: SEAT, pernas: SEAT, 'mao-e': [0.18, 1.61, -0.08],
};

export function buildVaqueiro() {
  const { model, part, other } = assemble('Vaqueiro', LOOKS, JOINTS), roll = dice(23), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const horse = (name: string, pieces: Piece[]) => part(name, pieces.map(([stuff, g]): Piece => [stuff, g.scale(K, K, K)]));
  const gem = (r: Point, at: Point, wide = 9, tall = 6) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const line = (stuff: Piece[0], points: Point[], thick: number, sides = 4, steps = points.length * 3): Piece => [stuff, strand(points, points.map(() => thick), sides, steps)];

  // --- The horse: bones showing at the hips, ribs, a long tired neck. ---
  horse('quadril', [['pelo', skinOver(melt(0.08, ball([0, 1.1, -0.6], [0.25, 0.25, 0.31]), limb([0, 1.1, -0.45], [0, 1.1, -0.2], 0.24, 0.24), ball([0.13, 1.27, -0.52], [0.07, 0.07, 0.09]), ball([-0.13, 1.27, -0.52], [0.07, 0.07, 0.09])), [-0.4, 0.72, -1.05], [0.4, 1.5, 0.12], 0.085)]]);
  const cloth = (u: number, w: number): Point => { const a = (u - 0.5) * 2.7, r = 0.31 + Math.abs(a) * 0.012; return [Math.sin(a) * r, 1.1 + Math.cos(a) * r * 0.98, -0.42 + w * 0.56]; };
  horse('tronco', [['pelo', skinOver(melt(0.1, ball([0, 1.09, -0.1], [0.27, 0.27, 0.45]), ball([0, 1.1, 0.32], [0.245, 0.29, 0.27])), [-0.45, 0.7, -0.68], [0.45, 1.5, 0.74], 0.088)],
    ['manta', sheet(cloth, 16, 4, 0.022)], line('costura', Array.from({ length: 9 }, (_, i) => cloth(i / 8, 0.02)), 0.018, 4, 16), line('costura', Array.from({ length: 9 }, (_, i) => cloth(i / 8, 0.98)), 0.018, 4, 16),
    ['couro', skinOver(melt(0.03, ball([0, 1.4, -0.14], [0.2, 0.07, 0.24]), ball([0, 1.47, -0.36], [0.17, 0.09, 0.05]), limb([0, 1.42, 0.08], [0, 1.54, 0.12], 0.05, 0.035)), [-0.28, 1.28, -0.46], [0.28, 1.62, 0.22], 0.06)],
    ['sola', bare(new THREE.TorusGeometry(0.285, 0.022, 5, 22).scale(1, 1.03, 1.6)).translate(0, 1.09, 0.02)],
  ]);
  const neck = melt(0.06, limb([0, 1.2, 0.36], [0, 1.62, 0.72], 0.2, 0.115), limb([0, 1.68, 0.76], [0, 1.52, 1.12], 0.115, 0.072), ball([0, 1.5, 1.16], [0.078, 0.07, 0.075]));
  const skin = skinOver(neck, [-0.32, 0.92, 0.08], [0.32, 1.86, 1.32], 0.072);
  horse('cabeca', [
    ['pelo', skin], ['focinho', skinOver((x, y, z) => Math.max(neck(x, y, z) - 0.01, 1.13 - z), [-0.14, 1.38, 1.06], [0.14, 1.62, 1.3], 0.045)],
    ...tufts(skin, 0.9, 0.05, roll, (p) => (Math.abs(p.x) < 0.075 && p.z < 0.66 && p.y > 1.4 ? { to: v(0.75, -0.45, -0.25), long: 0.2 } : null)).map((g): Piece => ['crina', g]),
    ['crina', strand([[0, 1.8, 0.74], [0.02, 1.78, 0.86], [0.04, 1.66, 0.94]], [0.05, 0.05, 0], 5, 6, false)], ['crina', strand([[0, 1.8, 0.74], [-0.03, 1.77, 0.86], [-0.03, 1.68, 0.96]], [0.04, 0.04, 0], 5, 6, false)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['pelo', facets(new THREE.ConeGeometry(0.042, 0.17, 6).scale(1, 1, 0.6)).rotateZ(-s * 0.3).translate(s * 0.075, 1.86, 0.72)], ['olho', gem([0.022, 0.028, 0.03], [s * 0.1, 1.69, 0.87])], ['brilho', gem([0.006, 0.007, 0.007], [s * 0.12, 1.7, 0.885], 6, 4)],
      ['pelo', strand([[s * 0.075, 1.735, 0.82], [s * 0.112, 1.725, 0.87], [s * 0.1, 1.69, 0.92]], [0.012, 0.022, 0.008], 5, 5)], ['olho', gem([0.012, 0.016, 0.012], [s * 0.04, 1.52, 1.225], 6, 4)],
      line('sola', [[s * 0.075, 1.8, 0.74], [s * 0.125, 1.68, 0.8], [s * 0.095, 1.53, 1.02], [0, 1.46, 1.06]], 0.013, 4, 10), ['metal', bare(new THREE.TorusGeometry(0.032, 0.009, 4, 10).rotateY(Math.PI / 2)).translate(s * 0.1, 1.535, 1.04)],
      line('sola', [[s * 0.105, 1.52, 1.04], [s * 0.2, 1.45, 0.75], [s * 0.18, 1.52, 0.35], [s * 0.1, 1.62, 0.12]], 0.011, 4, 10),
    ]), ['sola', bare(new THREE.TorusGeometry(0.1, 0.012, 4, 14)).rotateX(-0.42 + Math.PI / 2 - 1.57).translate(0, 1.585, 1.0)],
  ]);
  horse('cauda', [['pelo', strand([[0, 1.25, -0.84], [0, 1.18, -0.98], [0, 1.05, -1.04]], [0.045, 0.04, 0.035], 6, 5)], ...[0, 1, 2, 3, 4, 5].map((i): Piece => { const a = i * 1.05, x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05; return ['crina', strand([[x * 0.4, 1.1, -1.03 + z * 0.4], [x * 1.5, 0.82, -1.1 + z], [x, 0.45 + (i % 3) * 0.06, -1.06 + z]], [0.03, 0.05, 0], 5, 5, false)]; })]);
  const hoof = (x: number, z: number): Piece[] => [['casco', facets(new THREE.CylinderGeometry(0.066, 0.092, 0.11, 9).rotateX(-0.12).translate(x, 0.055, z))], ['claro', bare(new THREE.CylinderGeometry(0.058, 0.085, 0.09, 9)).translate(x, 0.14, z - 0.008)]];
  const upperFront = (): Piece[] => [['pelo', skinOver(limb([0.18, 1.0, 0.36], [0.2, 0.53, 0.36], 0.135, 0.07), [0, 0.38, 0.14], [0.38, 1.2, 0.58], 0.075)]];
  const lowerFront = (): Piece[] => [['pelo', skinOver(melt(0.03, ball([0.2, 0.52, 0.365], [0.078, 0.085, 0.082]), limb([0.2, 0.5, 0.36], [0.2, 0.13, 0.37], 0.056, 0.047)), [0.08, 0.02, 0.22], [0.33, 0.66, 0.52], 0.056)], ...hoof(0.2, 0.39)];
  const upperHind = (): Piece[] => [['pelo', skinOver(melt(0.05, ball([0.17, 0.96, -0.56], [0.13, 0.24, 0.21]), limb([0.18, 0.86, -0.52], [0.21, 0.57, -0.64], 0.12, 0.075)), [-0.02, 0.42, -0.88], [0.4, 1.28, -0.24], 0.076)]];
  const lowerHind = (): Piece[] => [['pelo', skinOver(floorAt(0.08, melt(0.03, limb([0.21, 0.57, -0.65], [0.21, 0.42, -0.76], 0.072, 0.054), limb([0.21, 0.42, -0.76], [0.21, 0.13, -0.7], 0.052, 0.046))), [0.08, 0.02, -0.9], [0.34, 0.72, -0.5], 0.056)], ...hoof(0.21, -0.68)];
  horse('braco-e', upperFront()); horse('braco-d', other(upperFront())); horse('antebraco-e', lowerFront()); horse('antebraco-d', other(lowerFront()));
  horse('coxa-e', upperHind()); horse('coxa-d', other(upperHind())); horse('canela-e', lowerHind()); horse('canela-d', other(lowerHind()));

  // --- The rider. ---
  const brim = (u: number, w: number): Point => { const a = u * Math.PI * 2, r = 0.115 + w * 0.17; return [Math.sin(a) * r, 1.93 + Math.abs(Math.sin(a)) ** 2 * w * 0.075 - Math.max(0, Math.cos(a)) * w * 0.06, -0.07 + Math.cos(a) * r * 1.08]; };
  const chest = melt(0.05, ball([0, 1.27, -0.1], [0.16, 0.13, 0.13]), ball([0, 1.52, -0.1], [0.185, 0.17, 0.125]), limb([0, 1.62, -0.1], [0, 1.74, -0.08], 0.06, 0.055));
  part('peao', [
    ['couro', skinOver(chest, [-0.26, 1.12, -0.28], [0.26, 1.72, 0.08], 0.056)],
    // The jacket: stitched yoke, loops of cord, a lining at the neck.
    line('costura', [[0, 1.33, 0.035], [0, 1.45, 0.045], [0, 1.6, 0.02]], 0.007, 4, 7), ...[0, 1, 2].map((i): Piece => line('costura', [[-0.055, 1.4 + i * 0.075, 0.032], [0, 1.385 + i * 0.075, 0.046], [0.055, 1.4 + i * 0.075, 0.032]], 0.007, 4, 5)),
    ...[1, -1].map((s): Piece => line('costura', [[s * 0.16, 1.62, -0.02], [s * 0.1, 1.5, 0.035], [s * 0.12, 1.36, 0.025]], 0.007, 4, 8)), ['sola', bare(new THREE.TorusGeometry(0.155, 0.022, 5, 18).rotateX(Math.PI / 2)).scale(1, 1, 0.84).translate(0, 1.27, -0.1)], ['metal', facets(new THREE.BoxGeometry(0.06, 0.05, 0.016)).translate(0, 1.27, 0.035)],
    ['manta', bare(new THREE.TorusGeometry(0.066, 0.026, 6, 14).rotateX(Math.PI / 2 + 0.3)).translate(0, 1.7, -0.08)], ['manta', facets(new THREE.ConeGeometry(0.06, 0.1, 4).rotateX(Math.PI).scale(1, 1, 0.3)).translate(0, 1.64, 0.015)],
    ['pele', skinOver(melt(0.02, ball([0, 1.84, -0.06], [0.088, 0.105, 0.098]), ball([0, 1.785, -0.01], [0.055, 0.045, 0.05]), ball([0, 1.835, 0.04], [0.018, 0.028, 0.026])), [-0.15, 1.68, -0.22], [0.15, 2.0, 0.12], 0.042)],
    ...[1, -1].map((s): Piece => ['bigode', strand([[0, 1.808, 0.046], [s * 0.035, 1.803, 0.042], [s * 0.068, 1.775, 0.012]], [0.012, 0.015, 0], 5, 5, false)]),
    // The hat, pulled down over the eyes; two of them shine under it.
    ['couro', sheet(brim, 22, 3, 0.016)], ['couro', skinOver(melt(0.02, ball([0, 1.94, -0.07], [0.125, 0.12, 0.13])), [-0.17, 1.87, -0.24], [0.17, 2.1, 0.1], 0.048)], ['sola', bare(new THREE.TorusGeometry(0.124, 0.012, 4, 18).rotateX(Math.PI / 2)).translate(0, 1.95, -0.07)], line('costura', Array.from({ length: 13 }, (_, i) => { const [x, y, z] = brim(i / 12, 0.97); return [x, y + 0.004, z] as Point; }), 0.009, 4, 24),
    ['metal', facets(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 6).rotateX(Math.PI / 2)).translate(0, 1.975, 0.055)], ...[1, -1].map((s): Piece => ['brilho', gem([0.01, 0.006, 0.006], [s * 0.034, 1.868, 0.034], 6, 4)]), ...[1, -1].map((s): Piece => line('sola', [[s * 0.112, 1.92, -0.06], [s * 0.085, 1.8, -0.02], [0, 1.735, 0.03]], 0.006, 4, 7)),
  ]);
  const leg = (): Piece[] => [['couro', skinOver(melt(0.03, limb([0.09, 1.2, -0.08], [0.28, 1.02, 0.1], 0.085, 0.07), limb([0.28, 1.02, 0.1], [0.32, 0.74, 0.02], 0.068, 0.05)), [-0.02, 0.64, -0.2], [0.42, 1.31, 0.21], 0.056)], ['sola', skinOver(melt(0.02, limb([0.32, 0.78, 0.02], [0.32, 0.67, 0.02], 0.054, 0.045), ball([0.33, 0.64, 0.08], [0.045, 0.036, 0.1])), [0.24, 0.57, -0.07], [0.41, 0.87, 0.22], 0.042)],
    line('costura', [[0.355, 1.04, 0.1], [0.375, 0.9, 0.06], [0.368, 0.78, 0.03]], 0.007, 4, 6), ['metal', bare(new THREE.TorusGeometry(0.06, 0.01, 4, 12)).translate(0.33, 0.655, 0.09)], line('sola', [[0.33, 0.72, 0.09], [0.32, 0.95, 0.05], [0.27, 1.13, -0.02]], 0.011, 4, 5), ['metal', facets(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 6).rotateX(Math.PI / 2)).translate(0.32, 0.66, -0.075)]];
  part('pernas', [...leg(), ...other(leg())]);
  const arm = (): Piece[] => [['couro', skinOver(melt(0.03, ball([0.19, 1.6, -0.08], [0.08, 0.08, 0.08]), limb([0.2, 1.59, -0.08], [0.27, 1.38, -0.02], 0.066, 0.05), limb([0.27, 1.38, -0.02], [0.17, 1.35, 0.2], 0.05, 0.042)), [0.05, 1.24, -0.22], [0.38, 1.74, 0.3], 0.05)], ['sola', skinOver(ball([0.155, 1.35, 0.24], [0.045, 0.042, 0.055]), [0.09, 1.28, 0.15], [0.22, 1.42, 0.32], 0.036)], line('costura', [[0.275, 1.6, -0.06], [0.325, 1.46, -0.04], [0.32, 1.38, 0.0]], 0.007, 4, 6)];
  part('mao-e', arm());
  part('mao-d', [...other(arm()), ...[0, 1, 2].map((i): Piece => ['corda', bare(new THREE.TorusGeometry(0.1 + i * 0.008, 0.013, 4, 16)).rotateY(1.2 + i * 0.12).translate(-0.17 - i * 0.012, 1.26, 0.25)])]);
  return model;
}
