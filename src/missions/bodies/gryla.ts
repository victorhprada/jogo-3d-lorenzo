// Grýla, made in code until her sculpted model is ready: the mother of the thirteen, a big tired ogress with bells on her horns, reading glasses and a very long list.
// `saco` is her sack: its joint is on the ground behind her heels, so that it grows backwards when `stuff` scales it. The patch, on the far side, faces -Z.
import * as THREE from 'three';
import { assemble, ball, bare, dice, floorAt, hoop, limb, melt, sheet, skinOver, strand, type Look, type Point, type Shape } from './sculpt.ts';

const LOOKS = {
  pele: [0x9db07c, 0.6, 0], nariz: [0xc98a6a, 0.45, 0], cabelo: [0xb9b6bd, 0.9, 0], chifre: [0xcdb48c, 0.5, 0], ouro: [0xf0bf4a, 0.25, 0.8, 0.1], olho: [0xffffff, 0.2, 0, 0.2], pupila: [0x16141a, 0.1, 0], boca: [0x5c2028, 0.5, 0], dente: [0xfff3d8, 0.35, 0],
  xale: [0x7a3f86, 0.95, 0], vestido: [0x2f5a63, 0.95, 0], avental: [0xe6dcc6, 0.95, 0], bota: [0x3a2a22, 0.6, 0], pano: [0xb58b58, 0.95, 0], corda: [0x6d4a2a, 0.9, 0], remendo: [0xf2503a, 0.9, 0, 0.35], ponto: [0xfff6dc, 0.8, 0, 0.3], papel: [0xfff2d2, 0.9, 0, 0.12], madeira: [0x8a5a34, 0.7, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.82, 0], saia: [0, 0.86, 0], tronco: [0, 0.92, 0], cabeca: [0, 1.52, 0.14], saco: [0, 0, -0.34],
  'braco-e': [0.33, 1.4, 0.05], 'antebraco-e': [0.5, 1.1, 0.1], 'coxa-e': [0.16, 0.76, 0], 'canela-e': [0.17, 0.4, 0.02],
};

export function buildGryla() {
  const { model, part, other } = assemble('Gryla', LOOKS, JOINTS), roll = dice(28);
  const gem = (r: Point, at: Point, wide = 8, tall = 6) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

  part('quadril', [['vestido', gem([0.3, 0.17, 0.25], [0, 0.84, 0])]]);
  // --- A skirt that has swept the mountain clean every spring. ---
  const skirt = melt(0.08, limb([0, 0.86, 0], [0, 0.3, 0.02], 0.3, 0.42), ball([0, 0.72, -0.06], [0.38, 0.24, 0.34]));
  const hem = Array.from({ length: 13 }, (_, i): Point => { const a = (i / 12) * Math.PI * 2; return [Math.sin(a) * 0.435, 0.17 + Math.sin(a * 4) * 0.02, 0.02 + Math.cos(a) * 0.43]; });
  part('saia', [
    ['vestido', skinOver((x, y, z) => Math.max(skirt(x, y, z), 0.15 - y), [-0.62, 0.0, -0.62], [0.62, 1.2, 0.64], 0.1)], ['xale', strand(hem, Array(13).fill(0.028), 5, 20)],
    ['avental', sheet((u, v) => { const x = (u - 0.5) * (0.32 + v * 0.12), y = 0.94 - v * 0.62; return [x, y, 0.31 + v * 0.17 - x * x * 0.9]; }, 5, 5, 0.012)], ['avental', gem([0.09, 0.07, 0.02], [0.06, 0.55, 0.42], 7, 4)],
  ]);
  // --- Shoulders a little bent, from carrying everything. ---
  const trunk = melt(0.1, ball([0, 1.05, 0.02], [0.33, 0.24, 0.27]), ball([0, 1.3, 0.03], [0.35, 0.23, 0.25]), ball([0, 1.36, -0.12], [0.24, 0.18, 0.17]));
  const wrapUp: Shape = (x, y, z) => Math.max(trunk(x, y, z) - 0.045, 1.02 + Math.abs(x) * 0.28 - y + (z > 0 ? Math.max(0, 0.16 - Math.abs(x)) * 0.9 : -0.1));
  part('tronco', [
    ['vestido', skinOver(trunk, [-0.54, 0.64, -0.46], [0.54, 1.72, 0.48], 0.1)], ['xale', skinOver(wrapUp, [-0.6, 0.74, -0.52], [0.6, 1.8, 0.54], 0.088)],
    ['xale', strand([[-0.02, 1.13, 0.3], [0.05, 1.0, 0.36], [0.04, 0.86, 0.36]], [0.05, 0.06, 0.07], 6, 4)], ['xale', strand([[0, 1.13, 0.3], [-0.08, 1.02, 0.35], [-0.1, 0.9, 0.35]], [0.05, 0.055, 0.06], 6, 4)], ['xale', gem([0.07, 0.055, 0.05], [0, 1.15, 0.31], 8, 5)],
    // Patches on the shawl, one for each son, or nearly.
    ...([[0.2, 1.24, 'remendo'], [-0.22, 1.32, 'avental'], [-0.3, 1.18, 'ouro'], [0.3, 1.4, 'vestido']] as const).map(([x, y, stuff]): Piece => { let z = 0.6; while (wrapUp(x, y, z) > 0 && z > 0) z -= 0.004; return [stuff === 'ouro' ? 'pano' : stuff, bare(new THREE.BoxGeometry(0.13, 0.13, 0.02)).rotateY(x * 1.9).rotateX(-0.15).rotateZ(x).translate(x, y, z)]; }),
    ['cabelo', gem([0.01, 0.01, 0.01], [0, 1.4, 0], 4, 2)],
  ]);
  // --- The face of somebody who has counted to thirteen since breakfast. ---
  const skull = melt(0.05, ball([0, 1.74, 0.16], [0.21, 0.21, 0.2]), ball([0, 1.6, 0.21], [0.18, 0.12, 0.16]), ball([0, 1.555, 0.3], [0.08, 0.06, 0.07]));
  const horn = (s: number): Point[] => [[s * 0.13, 1.88, 0.14], [s * 0.24, 2.0, 0.12], [s * 0.36, 2.04, 0.1], [s * 0.45, 1.97, 0.1], [s * 0.47, 1.87, 0.12]];
  part('cabeca', [
    ['pele', skinOver(skull, [-0.36, 1.32, -0.18], [0.36, 2.06, 0.52], 0.078)], ['nariz', skinOver(melt(0.03, ball([0, 1.665, 0.4], [0.055, 0.075, 0.07]), ball([0, 1.635, 0.46], [0.07, 0.06, 0.07])), [-0.16, 1.5, 0.24], [0.16, 1.84, 0.6], 0.05)], ['nariz', gem([0.016, 0.016, 0.014], [0.05, 1.675, 0.505], 5, 4)],
    ['boca', strand([[-0.1, 1.545, 0.345], [-0.03, 1.56, 0.385], [0.04, 1.56, 0.385], [0.1, 1.54, 0.345]], [0.012, 0.018, 0.018, 0.01], 5, 6)], ['dente', strand([[0.055, 1.55, 0.385], [0.06, 1.59, 0.395]], [0.016, 0.004], 4, 1)], ['dente', strand([[-0.06, 1.55, 0.38], [-0.065, 1.582, 0.39]], [0.014, 0.004], 4, 1)],
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.77, 0.1], [0.235, 0.215, 0.225])(x, y, z), z - 0.17 - (y - 1.74) * 0.6), [-0.36, 1.44, -0.24], [0.36, 2.1, 0.42], 0.085)], ['cabelo', gem([0.12, 0.11, 0.12], [0, 1.96, -0.03], 9, 7)], ['madeira', strand([[-0.19, 2.02, -0.02], [0.2, 1.93, -0.04]], [0.012, 0.012], 5, 1)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['chifre', strand(horn(s), [0.062, 0.056, 0.045, 0.03, 0.006], 7, 9)], ['ouro', gem([0.045, 0.045, 0.045], [s * 0.36, 1.955, 0.1], 7, 5)], ['ouro', gem([0.045, 0.045, 0.045], [s * 0.47, 1.83, 0.12], 7, 5)], ['pupila', gem([0.012, 0.018, 0.01], [s * 0.36, 1.945, 0.14], 4, 3)],
      ['olho', gem([0.048, 0.045, 0.024], [s * 0.095, 1.755, 0.342])], ['pupila', gem([0.018, 0.019, 0.01], [s * 0.09, 1.748, 0.363], 6, 4)], ['pele', bare(new THREE.SphereGeometry(1, 8, 4, 0, 6.3, 0, 1.45)).scale(0.054, 0.05, 0.03).rotateX(0.25).translate(s * 0.095, 1.758, 0.338)],
      ['cabelo', strand([[s * 0.03, 1.81, 0.385], [s * 0.1, 1.845, 0.365], [s * 0.18, 1.83, 0.3]], [0.022, 0.028, 0.008], 5, 4)],
      ['ouro', bare(new THREE.TorusGeometry(0.052, 0.007, 4, 12)).rotateX(-0.2).translate(s * 0.066, 1.7, 0.462)], ['ouro', strand([[s * 0.115, 1.705, 0.455], [s * 0.21, 1.73, 0.28]], [0.005, 0.005], 4, 1)],
      ['pele', skinOver(limb([s * 0.2, 1.72, 0.14], [s * 0.33, 1.77, 0.08], 0.045, 0.012), [s > 0 ? 0.08 : -0.44, 1.6, 0], [s > 0 ? 0.44 : -0.08, 1.88, 0.26], 0.06)], ['ouro', gem([0.024, 0.024, 0.024], [s * 0.24, 1.66, 0.14], 6, 4)],
      ['cabelo', strand([[s * 0.17, 1.84, 0.24], [s * 0.22, 1.74, 0.24], [s * 0.21, 1.62, 0.25]], [0.024, 0.02, 0.004], 4, 4)],
    ]),
  ]);
  const upper = (): Piece[] => [['vestido', skinOver(limb([0.33, 1.38, 0.05], [0.5, 1.1, 0.1], 0.125, 0.1), [0.06, 0.84, -0.2], [0.76, 1.66, 0.36], 0.09)]];
  const lower = (): Piece[] => [
    ['pele', skinOver(melt(0.03, limb([0.5, 1.1, 0.1], [0.58, 0.88, 0.2], 0.078, 0.06), ball([0.6, 0.82, 0.23], [0.065, 0.075, 0.07])), [0.3, 0.62, -0.08], [0.78, 1.28, 0.42], 0.072)], ['vestido', bare(new THREE.TorusGeometry(0.085, 0.03, 5, 11).rotateX(Math.PI / 2 - 0.4).rotateZ(0.3)).translate(0.525, 1.03, 0.13)],
    ...[-1, 0, 1].map((k): Piece => ['pele', strand([[0.615 + k * 0.03, 0.78, 0.25], [0.61 + k * 0.03, 0.73, 0.29], [0.59 + k * 0.028, 0.72, 0.32]], [0.024, 0.021, 0.012], 5, 3)]),
  ];
  // The list: it starts in her hand and ends in the street.
  const rows = 13, scroll = (u: number, v: number): Point => { const a = v * 1.05; return [0.6 + (u - 0.5) * 0.24, 0.98 - Math.min(a, 0.8) * 1.02 + Math.max(0, a - 0.8) * 0.02, 0.33 + Math.sin(v * 7) * 0.03 + Math.max(0, a - 0.72) * 0.9]; };
  const list: Piece[] = [['papel', sheet(scroll, 2, 14, 0.01)], ['madeira', bare(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 7)).rotateZ(Math.PI / 2).translate(0.6, 0.99, 0.325)], ...Array.from({ length: rows }, (_, i): Piece => { const [, y, z] = scroll(0.5, 0.05 + i * 0.05); return [i % 5 === 3 ? 'remendo' : 'pupila', bare(new THREE.BoxGeometry(roll(0.1, 0.17), 0.012, 0.006)).translate(0.59, y, z + 0.012)]; })];
  // A wooden spoon as long as an oar, for pointing.
  const spoon: Piece[] = [['madeira', strand([[-0.61, 0.6, 0.2], [-0.61, 0.9, 0.27], [-0.61, 1.45, 0.4]], [0.02, 0.022, 0.026], 6, 4)], ['madeira', gem([0.09, 0.13, 0.04], [-0.61, 1.56, 0.43], 9, 6)]];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', [...lower(), ...list]); part('antebraco-d', [...other(lower()), ...spoon]);
  const thigh = (): Piece[] => [['vestido', strand([[0.16, 0.8, 0], [0.17, 0.4, 0.02]], [0.12, 0.095], 7, 2)]];
  const boot = (): Piece[] => [['bota', strand([[0.17, 0.44, 0.02], [0.17, 0.1, 0]], [0.09, 0.085], 7, 2)], ['bota', skinOver(floorAt(0.004, ball([0.175, 0.07, 0.08], [0.1, 0.085, 0.17])), [0, -0.09, -0.18], [0.36, 0.24, 0.34], 0.078)], ['avental', hoop([0.17, 0.4, 0.02], 0.092, 0.018, 0, 1, 10)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', boot()); part('canela-d', other(boot()));

  // --- The sack, where a whole winter fitted once. ---
  const body = melt(0.08, ball([0, 0.46, -0.84], [0.48, 0.47, 0.46]), ball([0.16, 0.7, -0.8], [0.26, 0.24, 0.26]), ball([-0.2, 0.36, -0.86], [0.32, 0.34, 0.32]), limb([0, 0.86, -0.76], [0, 1.08, -0.66], 0.2, 0.1));
  const back = (x: number, y: number) => { let z = -1.8; while (body(x, y, z) > 0 && z < -0.5) z += 0.004; return z; };
  const square = Array.from({ length: 9 }, (_, i): [number, number] => [-0.2 + (i % 3) * 0.2, 0.3 + Math.floor(i / 3) * 0.19]);
  const stitch = (x: number, y: number, turn: number): Piece => ['ponto', bare(new THREE.BoxGeometry(0.1, 0.022, 0.03)).rotateZ(turn).translate(x, y, back(x, y) - 0.022)];
  part('saco', [
    ['pano', skinOver(floorAt(0.005, body), [-0.68, -0.12, -1.46], [0.68, 1.34, -0.2], 0.1)], ['pano', strand([[0, 1.06, -0.67], [0.03, 1.2, -0.62], [0.02, 1.3, -0.56]], [0.09, 0.13, 0.19], 9, 3)], ['corda', hoop([0, 1.1, -0.655], 0.105, 0.024, -0.3, 1, 12)], ['corda', strand([[0.08, 1.1, -0.6], [0.24, 1.0, -0.42], [0.3, 0.9, -0.24]], [0.022, 0.022, 0.018], 5, 5)],
    ['remendo', sheet((u, v) => { const x = (u - 0.5) * 0.48, y = 0.7 - v * 0.46; return [x, y, back(x, y) - 0.014]; }, 5, 5, 0.012)],
    ...square.filter((_, i) => i !== 4).map(([x, y], i) => stitch(x * 1.18, 0.47 + (y - 0.49) * 1.24, i % 3 === 0 ? 0.7 : i % 3 === 1 ? -0.1 : 1.5)), stitch(-0.04, 0.47, 0.785), stitch(0.0, 0.47, -0.785),
    // What does not quite fit any more.
    ['madeira', strand([[0.12, 1.22, -0.6], [0.22, 1.48, -0.52]], [0.02, 0.02], 5, 1)], ['madeira', gem([0.06, 0.08, 0.03], [0.24, 1.53, -0.505], 7, 5)], ['ouro', strand([[-0.06, 1.24, -0.6], [-0.12, 1.42, -0.58]], [0.014, 0.014], 5, 1)], ['ouro', gem([0.045, 0.06, 0.02], [-0.135, 1.47, -0.575], 7, 5)],
  ]);
  return model;
}
