// Skrymir, made in code like thrym.ts until his sculpted model is ready. A giant in striped pyjamas and a nightcap who walks in his sleep, with a mitten so big that the squirrel moved in: it has a door, a window and a chimney.
// `palpebra` are his closed eyelids; the game hides them when he wakes up.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xe0a07c, 0.7, 0], barba: [0xb5561f, 0.95, 0], pijama: [0x8fb4e8, 0.9, 0], punho: [0xf4f0e4, 0.9, 0], gorro: [0x2f56b0, 0.9, 0], pompom: [0xfff6e0, 0.95, 0], luva: [0xb23a34, 0.95, 0], la: [0xf2d6a8, 0.95, 0], botao: [0xf2c14a, 0.35, 0.3],
  madeira: [0x7a4a26, 0.8, 0], janela: [0xffd67a, 0.3, 0, 1.4], olho: [0xfdf8ee, 0.2, 0], iris: [0x5a8fd6, 0.2, 0], pupila: [0x10141c, 0.1, 0], boca: [0x6e2530, 0.6, 0], dente: [0xfff6e2, 0.3, 0], pantufa: [0x9a6b4a, 0.95, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.68, 0], tronco: [0, 0.76, 0], cabeca: [0, 1.42, 0.05], palpebra: [0, 1.6, 0.14], juba: [0, 1.74, 0.02],
  'braco-e': [0.37, 1.3, 0.02], 'antebraco-e': [0.56, 1.0, 0.02], 'coxa-e': [0.17, 0.62, 0], 'canela-e': [0.19, 0.35, 0.02],
};

export function buildSkrymir() {
  const { model, part, other } = assemble('Skrymir', LOOKS, JOINTS), roll = dice(37), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const box = (r: Point, at: Point) => bare(new THREE.BoxGeometry(...r)).translate(...at);

  part('quadril', [['pijama', skinOver(ball([0, 0.7, 0], [0.33, 0.2, 0.28]), [-0.46, 0.42, -0.4], [0.46, 0.98, 0.4], 0.09)]]);
  const belly = skinOver(melt(0.1, ball([0, 0.93, 0.05], [0.4, 0.31, 0.36]), ball([0, 1.2, 0], [0.38, 0.24, 0.27])), [-0.55, 0.52, -0.42], [0.55, 1.54, 0.54], 0.095);
  part('tronco', [
    ['pijama', belly], ['punho', bare(new THREE.TorusGeometry(0.2, 0.045, 6, 18).rotateX(1.35)).translate(0, 1.4, 0.04)], ['punho', strand([[0, 1.36, 0.23], [0, 1.18, 0.31], [0, 0.95, 0.405], [0, 0.75, 0.37]], [0.035, 0.035, 0.035, 0.03], 4, 8)],
    ...[[1.27, 0.29], [1.1, 0.37], [0.92, 0.435]].map(([y, z]): Piece => ['botao', gem([0.034, 0.034, 0.018], [0, y, z], 9, 5)]),
    ['punho', box([0.15, 0.14, 0.02], [0.19, 1.2, 0.275]).applyMatrix4(new THREE.Matrix4())], ['gorro', gem([0.03, 0.03, 0.012], [0.19, 1.2, 0.29], 7, 5)],
  ]);

  // --- The head, asleep: open mouth, a beard like a haystack. ---
  const skull = melt(0.05, ball([0, 1.6, 0.05], [0.215, 0.2, 0.2]), ball([0, 1.49, 0.09], [0.185, 0.12, 0.165]));
  const beard = skinOver(melt(0.05, ball([0, 1.42, 0.16], [0.2, 0.13, 0.13]), ball([0, 1.3, 0.21], [0.15, 0.13, 0.1]), ball([0.15, 1.51, 0.1], [0.07, 0.1, 0.1]), ball([-0.15, 1.51, 0.1], [0.07, 0.1, 0.1])), [-0.32, 1.1, -0.04], [0.32, 1.68, 0.4], 0.07);
  part('cabeca', [
    ['pele', skinOver(skull, [-0.3, 1.32, -0.22], [0.3, 1.86, 0.32], 0.065)], ['pele', gem([0.068, 0.06, 0.07], [0, 1.565, 0.27], 11, 8)], ['barba', beard],
    ...tufts(beard, 1.5, 0.045, roll, (p, n) => (p.z > 0.06 && p.y < 1.5 ? { to: v(p.x * 0.8, -1, 0.15).addScaledVector(n, 0.4), long: 0.14 } : null)).map((g): Piece => ['barba', g]),
    ['boca', gem([0.062, 0.04, 0.03], [0, 1.455, 0.275], 10, 6)], ['dente', box([0.03, 0.026, 0.012], [0.02, 1.485, 0.297])],
    ...[1, -1].flatMap((s): Piece[] => [
      ['barba', strand([[s * 0.015, 1.515, 0.295], [s * 0.09, 1.52, 0.29], [s * 0.17, 1.47, 0.225], [s * 0.21, 1.5, 0.17]], [0.032, 0.04, 0.03, 0.004], 6, 6)], ['barba', strand([[s * 0.035, 1.69, 0.235], [s * 0.09, 1.715, 0.225], [s * 0.15, 1.69, 0.18]], [0.018, 0.026, 0.008], 5, 5)],
      ['olho', gem([0.044, 0.044, 0.02], [s * 0.085, 1.635, 0.222])], ['iris', gem([0.023, 0.026, 0.01], [s * 0.081, 1.635, 0.238], 9, 6)], ['pupila', gem([0.012, 0.014, 0.006], [s * 0.08, 1.635, 0.247], 7, 5)],
      ['pele', gem([0.035, 0.06, 0.045], [s * 0.222, 1.58, 0.03], 8, 6)],
    ]),
  ]);
  part('palpebra', [1, -1].flatMap((s): Piece[] => [['pele', gem([0.054, 0.052, 0.034], [s * 0.085, 1.635, 0.224], 11, 7)], ['barba', strand([[s * 0.036, 1.622, 0.246], [s * 0.085, 1.604, 0.257], [s * 0.134, 1.622, 0.238]], [0.004, 0.007, 0.004], 4, 5)]]));
  part('juba', [ // the nightcap
    ['gorro', skinOver(melt(0.05, ball([0, 1.75, 0.02], [0.215, 0.12, 0.2]), limb([0, 1.84, -0.02], [-0.12, 1.96, -0.12], 0.13, 0.085), limb([-0.12, 1.96, -0.12], [-0.29, 1.82, -0.2], 0.08, 0.045)), [-0.42, 1.6, -0.34], [0.3, 2.1, 0.28], 0.07)],
    ['punho', bare(new THREE.TorusGeometry(0.2, 0.042, 6, 20).rotateX(Math.PI / 2 - 0.12).scale(1.03, 1, 0.98)).translate(0, 1.735, 0.03)], ['pompom', facets(new THREE.IcosahedronGeometry(0.075, 1)).translate(-0.32, 1.75, -0.22)],
  ]);

  const upper = (): Piece[] => [['pijama', skinOver(limb([0.35, 1.3, 0.02], [0.56, 1.0, 0.02], 0.15, 0.115), [0.12, 0.82, -0.2], [0.76, 1.5, 0.22], 0.085)]];
  const lower = (): Piece[] => [['pijama', skinOver(limb([0.56, 1.0, 0.02], [0.66, 0.77, 0.07], 0.115, 0.1), [0.38, 0.62, -0.16], [0.84, 1.16, 0.24], 0.075)], ['punho', bare(new THREE.TorusGeometry(0.1, 0.03, 5, 14).rotateX(Math.PI / 2 - 0.2).rotateZ(0.41)).translate(0.665, 0.755, 0.075)]];
  const hand = (): Piece[] => [['pele', skinOver(ball([0.695, 0.65, 0.09], [0.075, 0.1, 0.09]), [0.56, 0.5, -0.05], [0.84, 0.8, 0.24], 0.055)], ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.705, 0.6, 0.09 + i * 0.055], [0.735, 0.51, 0.1 + i * 0.06], [0.71, 0.45, 0.115 + i * 0.058]], [0.035, 0.034, 0.025], 6, 4)]), ['pele', strand([[0.67, 0.67, 0.15], [0.65, 0.59, 0.21], [0.66, 0.54, 0.22]], [0.03, 0.032, 0.022], 6, 4)]];
  // The mitten: a house with a red woollen roof.
  const mitten = skinOver(melt(0.05, ball([0.76, 0.46, 0.1], [0.19, 0.27, 0.2]), limb([0.72, 0.52, 0.24], [0.69, 0.4, 0.36], 0.085, 0.075)), [0.48, 0.1, -0.18], [1.04, 0.8, 0.52], 0.08);
  part('braco-e', upper()); part('braco-d', other(upper()));
  part('antebraco-e', [...lower(), ['luva', mitten], ['la', bare(new THREE.TorusGeometry(0.125, 0.05, 6, 16).rotateX(Math.PI / 2 - 0.1).rotateZ(0.3)).translate(0.7, 0.715, 0.085)], ['la', strand([[0.62, 0.5, 0.275], [0.76, 0.53, 0.31], [0.9, 0.49, 0.25]], [0.012, 0.014, 0.012], 4, 5)],
    ['madeira', box([0.02, 0.17, 0.1], [0.945, 0.4, 0.09])], ['botao', gem([0.01, 0.01, 0.01], [0.958, 0.4, 0.12], 6, 4)], ['madeira', box([0.02, 0.1, 0.1], [0.935, 0.56, 0.0])], ['janela', box([0.024, 0.075, 0.075], [0.936, 0.56, 0.0])], ['madeira', box([0.028, 0.075, 0.012], [0.937, 0.56, 0.0])], ['madeira', box([0.028, 0.012, 0.075], [0.937, 0.56, 0.0])],
    ['madeira', box([0.055, 0.12, 0.055], [0.86, 0.72, -0.04])]]);
  part('antebraco-d', other([...lower(), ...hand()]));
  const thigh = (): Piece[] => [['pijama', skinOver(limb([0.17, 0.62, 0], [0.19, 0.35, 0.02], 0.16, 0.13), [-0.05, 0.18, -0.2], [0.4, 0.8, 0.22], 0.08)]];
  const shin = (): Piece[] => [['pijama', skinOver(limb([0.19, 0.35, 0.02], [0.195, 0.16, 0.02], 0.13, 0.12), [0, 0.06, -0.16], [0.38, 0.5, 0.2], 0.075)], ['punho', bare(new THREE.TorusGeometry(0.115, 0.03, 5, 16).rotateX(Math.PI / 2)).translate(0.195, 0.14, 0.02)],
    // Slippers like two bears.
    ['pantufa', skinOver(floorAt(0, ball([0.2, 0.07, 0.09], [0.13, 0.095, 0.2])), [0.03, -0.07, -0.16], [0.37, 0.22, 0.34], 0.06)], ...[-1, 1].map((s): Piece => ['pantufa', gem([0.036, 0.036, 0.02], [0.2 + s * 0.07, 0.15, 0.17], 7, 5)]), ...[-1, 1].map((s): Piece => ['pupila', gem([0.012, 0.012, 0.008], [0.2 + s * 0.04, 0.105, 0.262], 6, 4)]), ['punho', gem([0.04, 0.028, 0.02], [0.2, 0.065, 0.285], 7, 5)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
