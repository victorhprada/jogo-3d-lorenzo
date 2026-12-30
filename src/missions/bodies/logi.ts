// Logi, made in code like thrym.ts until his sculpted model is ready. The fire that ate faster than Loki: a round, cheerful bonfire on two legs of firewood, with a napkin round his neck and cutlery in his hands. Water puts out the flames, and what is left is a small ember with hiccups.
import * as THREE from 'three';
import { assemble, ball, bare, carve, dice, hoop, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  fogo: [0xff6a14, 0.8, 0], lingua: [0xff8a1c, 0.7, 0], miolo: [0xffd24a, 0.7, 0], carvao: [0x1d1614, 0.95, 0], lenha: [0x7a4a28, 0.9, 0], cerne: [0xe0b070, 0.85, 0],
  pano: [0xfff6e8, 0.9, 0], barra: [0xd8262c, 0.9, 0], olho: [0xfffbe8, 0.2, 0, 1], pupila: [0x120a08, 0.1, 0], boca: [0x7a1408, 0.6, 0], prata: [0xd8dde2, 0.25, 0.9],
  madeira: [0x2f7fc0, 0.7, 0], ferro: [0x3a3f47, 0.45, 0.8], agua: [0x8fe6ff, 0.05, 0, 1.6],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.42, 0], tronco: [0, 0.5, 0], cabeca: [0, 1.22, 0.02], juba: [0, 1.5, -0.02], chama: [0, 0.8, 0],
  'braco-e': [0.47, 1.02, 0.04], 'antebraco-e': [0.74, 0.76, 0.12], 'coxa-e': [0.23, 0.42, 0], 'canela-e': [0.24, 0.24, 0],
};

export function buildLogi() {
  const { model, part, other } = assemble('Logi', LOOKS, JOINTS), roll = dice(41);
  const gem = (r: Point, at: Point, wide = 12, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  /** A tongue of fire: fat at the root, curling at the tip. */
  const flame = (stuff: Piece[0], at: Point, out: Point, tall: number, fat: number, curl = 0.05): Piece => {
    const [x, y, z] = at, [a, b, c] = out;
    return [stuff, strand([[x - a * 0.06, y - 0.05, z - c * 0.06], [x + a * tall * 0.24, y + (0.22 + b * 0.2) * tall, z + c * tall * 0.24], [x + a * tall * 0.3, y + 0.55 * tall, z + c * tall * 0.3], [x + a * (tall * 0.22 + curl * 0.2), y + 0.82 * tall, z + c * (tall * 0.22 + curl * 0.2)], [x + a * (tall * 0.3 + curl), y + 1.12 * tall, z + c * (tall * 0.3 + curl)]], [fat * 0.8, fat, fat * 0.82, fat * 0.4, 0], 6, 8)];
  };

  part('quadril', [['fogo', skinOver(ball([0, 0.46, 0.01], [0.4, 0.16, 0.36]), [-0.5, 0.2, -0.46], [0.5, 0.68, 0.46], 0.09)]]);

  // --- A belly that is most of him. ---
  const paunch = melt(0.12, ball([0, 0.82, 0.03], [0.57, 0.47, 0.51]), ball([0, 1.16, 0], [0.36, 0.2, 0.32]));
  const bib = (u: number, v: number, out: number): Point => { // a napkin tied at the neck, down over the belly
    const a = (u - 0.5) * 1.75 * (1 - v * 0.72), y = 1.2 - v * 0.58, r = Math.sqrt(Math.max(0.05, 1 - ((y - 0.82) / 0.49) ** 2)), k = y > 1.04 ? Math.max(r, 0.66) : r;
    return [Math.sin(a) * 0.57 * k, y + Math.abs(u - 0.5) * 0.06, 0.03 + Math.cos(a) * 0.53 * k + 0.035 + out + Math.sin(u * 14) * 0.008 * v];
  };
  const square = (u0: number, u1: number, v0: number, v1: number, out: number, across = 8, down = 8) => sheet((u, v) => bib(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v, out), across, down);
  part('tronco', [
    ['fogo', skinOver(paunch, [-0.7, 0.26, -0.6], [0.7, 1.44, 0.66], 0.098)],
    ['pano', square(0, 1, 0, 1, 0, 8)],
    ...[0.12, 0.38, 0.62, 0.88].map((u): Piece => ['barra', square(u - 0.045, u + 0.045, 0, 1, 0.008, 1)]), ...[0.22, 0.5, 0.78].map((v): Piece => ['barra', square(0, 1, v - 0.05, v + 0.05, 0.01, 8, 1)]),
    ['pano', hoop([0, 1.215, 0.01], 0.35, 0.045, 0, 0.92, 18)], ...[1, -1].map((s): Piece => ['pano', strand([[0, 1.22, -0.33], [s * 0.1, 1.29, -0.42], [s * 0.19, 1.2, -0.47]], [0.03, 0.065, 0.02], 6, 6)]),
    // Bits of firewood he has not finished yet.
    ...([[0.42, 0.66, -0.22, 0.7], [-0.36, 0.95, -0.3, -0.5]] as const).map(([x, y, z, tilt]): Piece => ['carvao', bare(new THREE.CylinderGeometry(0.05, 0.06, 0.28, 7).rotateZ(tilt).rotateX(0.5)).translate(x, y, z)]),
  ]);
  // Flames down his back and sides.
  part('chama', Array.from({ length: 19 }, (_, i): Piece => {
    const row = i % 3, a = Math.PI * (0.42 + 1.16 * ((i + roll(0, 0.5)) / 19)), y = [0.62, 0.86, 1.08][row], r = Math.sqrt(1 - ((y - 0.82) / 0.52) ** 2), s = Math.sin(a), c = Math.cos(a);
    return flame(row === 1 ? 'miolo' : 'lingua', [s * 0.53 * r, y, 0.02 + c * 0.47 * r], [s, 0.2, c], roll(0.36, 0.56), roll(0.085, 0.115));
  }));

  // --- A round face, all mouth. ---
  const skull = melt(0.07, ball([0, 1.44, 0.04], [0.35, 0.3, 0.31]), ball([0, 1.33, 0.1], [0.36, 0.17, 0.27]));
  const grin = melt(0.03, ball([0, 1.31, 0.4], [0.2, 0.1, 0.17]), limb([-0.21, 1.385, 0.34], [0.21, 1.385, 0.34], 0.02));
  part('cabeca', [
    ['fogo', skinOver(carve(0.02, skull, grin), [-0.5, 1.06, -0.38], [0.5, 1.84, 0.5], 0.065)],
    ['boca', gem([0.2, 0.115, 0.12], [0, 1.315, 0.24])], ['miolo', gem([0.1, 0.045, 0.08], [0, 1.245, 0.325], 10, 6)],
    ...[-2, -1, 0, 1, 2].map((i): Piece => ['carvao', bare(new THREE.BoxGeometry(0.052, 0.058, 0.03).rotateZ(i * 0.08)).translate(i * 0.068, 1.375 + Math.abs(i) * 0.006, 0.352 - i * i * 0.012)]), // teeth of coal
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.078, 0.1, 0.05], [s * 0.128, 1.535, 0.3])], ['pupila', gem([0.043, 0.058, 0.025], [s * 0.118, 1.53, 0.338], 10, 6)], ['olho', gem([0.014, 0.018, 0.01], [s * 0.118 + 0.016, 1.556, 0.361], 6, 4)],
      ['carvao', strand([[s * 0.05, 1.665, 0.31], [s * 0.13, 1.7, 0.29], [s * 0.225, 1.655, 0.235]], [0.02, 0.032, 0.012], 6, 6)],
      ['lingua', gem([0.075, 0.055, 0.05], [s * 0.265, 1.395, 0.265], 10, 6)], // cheeks, glowing with a good meal
    ]),
  ]);
  part('juba', [
    flame('fogo', [0, 1.62, 0.02], [0.25, 0.4, 0], 0.66, 0.18, 0.12), flame('miolo', [0.02, 1.64, 0.13], [-0.35, 0.3, 0.3], 0.36, 0.095),
    ...Array.from({ length: 9 }, (_, i): Piece => { const a = (i / 9) * Math.PI * 2 + 0.3, s = Math.sin(a), c = Math.cos(a), front = c > 0.6; return flame(i % 3 === 1 ? 'miolo' : 'lingua', [s * 0.25, 1.6, c * 0.2 + 0.01], [s, 0.3, c], front ? 0.22 : roll(0.36, 0.5), front ? 0.07 : 0.1); }),
  ]);

  // --- Arms of fire, hands of coal. ---
  const upper = (): Piece[] => [['fogo', skinOver(limb([0.45, 1.03, 0.03], [0.74, 0.76, 0.12], 0.115, 0.09), [0.26, 0.6, -0.14], [0.9, 1.2, 0.28], 0.075)]];
  const lower = (): Piece[] => [
    ['fogo', skinOver(limb([0.74, 0.76, 0.12], [0.8, 0.52, 0.26], 0.09, 0.1), [0.58, 0.36, -0.02], [0.96, 0.92, 0.42], 0.07)],
    ['carvao', skinOver(melt(0.03, ball([0.815, 0.46, 0.3], [0.09, 0.085, 0.085]), limb([0.77, 0.47, 0.35], [0.73, 0.43, 0.42], 0.034), limb([0.83, 0.43, 0.36], [0.82, 0.38, 0.42], 0.036)), [0.62, 0.28, 0.16], [0.98, 0.62, 0.5], 0.055)],
    flame('lingua', [0.8, 0.66, 0.14], [0.7, 0.3, -0.7], 0.26, 0.055, 0.06),
  ];
  // The cutlery points forwards and up, out of the fists.
  const along = (t: number, x = 0, up = 0): Point => [0.79 + x, 0.42 + t * 0.34 + up, 0.36 + t * 0.62 - up * 0.5];
  const grip = (): Piece => ['madeira', strand([along(-0.3), along(-0.1), along(0.3)], [0.034, 0.038, 0.026], 7, 4)];
  const spoon: Piece[] = [grip(), ['prata', strand([along(-0.25), along(0.1), along(0.62)], [0.024, 0.018, 0.02], 6, 6)], ['prata', bare(new THREE.SphereGeometry(1, 12, 8)).scale(0.085, 0.03, 0.125).rotateX(-0.5).translate(...along(0.8))]];
  const fork: Piece[] = [grip(), ['prata', strand([along(-0.25), along(0.1), along(0.6)], [0.024, 0.018, 0.022], 6, 6)], ['prata', strand([along(0.68, -0.075, 0.01), along(0.6), along(0.68, 0.075, 0.01)], [0.018, 0.026, 0.018], 6, 6)],
    ...[-0.075, 0, 0.075].map((x): Piece => ['prata', strand([along(x ? 0.67 : 0.6, x, 0.005), along(0.98, x, 0.02)], [0.018, 0.009], 6, 3)])];
  part('braco-e', upper()); part('braco-d', other(upper()));
  part('antebraco-e', [...lower(), ...spoon]); part('antebraco-d', other([...lower(), ...fork]));

  // --- Two logs to stand on. ---
  const log = (at: Point, r: number, long: number, tilt: number): Piece[] => {
    const lay = (g: THREE.BufferGeometry) => bare(g).rotateX(tilt).translate(...at);
    return [['lenha', lay(new THREE.CylinderGeometry(r, r * 1.08, long, 10, 2))], ['cerne', lay(new THREE.CylinderGeometry(r * 0.86, r * 0.86, long + 0.012, 10))]];
  };
  const thigh = (): Piece[] => log([0.235, 0.34, 0], 0.125, 0.26, 0), shin = (): Piece[] => [...log([0.24, 0.17, 0], 0.115, 0.22, 0), ...log([0.24, 0.1, 0.1], 0.1, 0.4, Math.PI / 2), ['lenha', strand([[0.33, 0.12, 0.12], [0.41, 0.2, 0.13]], [0.03, 0.02], 6, 3)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh()));
  part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** A barrel of water, open at the top, that stands on its origin: painted blue, so that nobody takes it for firewood. */
export function buildBarrel() {
  const { model, part } = assemble('Logi', LOOKS, { quadril: [0, 0, 0] });
  const turn = (points: [number, number][], n = 16) => bare(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), n));
  const drop = (z: number) => bare(new THREE.SphereGeometry(1, 10, 8)).scale(0.13, 0.14, 0.03).translate(0, 0.4, z);
  part('quadril', [
    ['madeira', turn([[0.02, 0], [0.33, 0], [0.4, 0.22], [0.42, 0.45], [0.4, 0.68], [0.34, 0.9], [0.29, 0.9], [0.3, 0.78]])],
    ...[0.13, 0.76].map((y): Piece => ['ferro', bare(new THREE.CylinderGeometry(0.395, 0.385, 0.07, 18, 1)).translate(0, y, 0)]),
    ['agua', bare(new THREE.CircleGeometry(0.31, 16).rotateX(-Math.PI / 2)).translate(0, 0.84, 0)],
    ...[0.41, -0.41].flatMap((z): Piece[] => [['agua', drop(z)], ['agua', strand([[0, 0.46, z], [0, 0.64, z * 0.98]], [0.1, 0], 8, 4)]]), // a drop painted on both sides
  ]);
  return model;
}
